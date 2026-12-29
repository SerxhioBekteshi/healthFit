import type {
  Gym as GymRow,
  GymSubscription as SubscriptionRow,
  Prisma,
} from '@prisma/client';
import { env } from '@/config/env';
import { ConflictError, NotFoundError, ValidationError } from '@/errors';
import { chargePayment } from '@/payments';
import { addressOf } from '@/services/gyms/domains';
import type { PlatformContext, TenantContext } from '@/tenant/context';
import { addDays, addMonths, parseDateOnly, todayUtc } from '@/utils/dates';
import type {
  GymSubscription,
  GymSubscriptionCycle,
  GymSubscriptionPayment,
  MyGymBilling,
  SuspendOverdueResult,
} from '@gym/shared/types';
import type {
  CreateGymSubscriptionValues,
  SubscriptionPaymentValues,
  SubscriptionTerms,
  UpdateGymSubscriptionValues,
} from '@gym/shared/validation/gym-subscriptions';
import {
  amountDue,
  toDto,
  toPaymentDto,
  type SubscriptionUsage,
} from './terms';
import { renewalCheckoutMode } from './checkout';

export { amountDue, effectiveSubscriptionStatus } from './terms';

const includeGym = { gym: true };

const advance = (date: Date, cycle: GymSubscriptionCycle): Date =>
  addMonths(date, cycle === 'monthly' ? 1 : 12);

const requireSubscription = async (ctx: PlatformContext, id: string) => {
  const row = await ctx.db.gymSubscription.findUnique({
    where: { id },
    include: includeGym,
  });
  if (!row) {
    throw new NotFoundError('Subscription not found.');
  }
  return row;
};

// A tier is priced in one currency, so it only fits gyms of that currency.
const assertPlanFits = async (
  db: Prisma.TransactionClient,
  planId: string | null,
  gym: GymRow
): Promise<void> => {
  if (!planId) {
    return;
  }
  const plan = await db.platformPlan.findUnique({ where: { id: planId } });
  if (!plan) {
    throw new NotFoundError('Plan not found.');
  }
  if (plan.currency !== gym.currency) {
    throw new ValidationError(
      "This plan is in a different currency than the gym's."
    );
  }
};

const usageOf = async (
  db: PlatformContext['db'],
  gymIds: string[]
): Promise<Map<string, SubscriptionUsage>> => {
  const where = { gymId: { in: gymIds }, isActive: true };
  const locations = await db.gymLocation.groupBy({
    by: ['gymId'],
    where,
    _count: { _all: true },
  });
  const usage = new Map<string, SubscriptionUsage>(
    gymIds.map((id) => [id, { locations: 0 }])
  );
  for (const row of locations) {
    const entry = usage.get(row.gymId);
    if (entry) entry.locations = row._count._all;
  }
  return usage;
};

const withUsage = async (
  ctx: PlatformContext,
  row: SubscriptionRow & { gym: GymRow }
): Promise<GymSubscription> =>
  toDto(row, (await usageOf(ctx.db, [row.gymId])).get(row.gymId));

const termsData = (terms: SubscriptionTerms) => ({
  planId: terms.planId,
  planName: terms.planName,
  cycle: terms.cycle,
  price: terms.price.toFixed(2),
  setupFee: terms.setupFee.toFixed(2),
  maxLocations: terms.maxLocations,
  customDomainPrice: terms.customDomainPrice?.toFixed(2) ?? null,
});

export const gymSubscriptionService = {
  async list(ctx: PlatformContext): Promise<GymSubscription[]> {
    const rows = await ctx.db.gymSubscription.findMany({
      include: includeGym,
      orderBy: { createdAt: 'desc' },
    });
    const usage = await usageOf(
      ctx.db,
      rows.map((row) => row.gymId)
    );
    return rows.map((row) => toDto(row, usage.get(row.gymId)));
  },

  // Nothing is paid yet: the paid-through date starts at the start date. Runs inside the caller's
  // transaction when the gym is created together with its subscription (signup approval).
  async createFor(
    db: Prisma.TransactionClient,
    gym: GymRow,
    terms: SubscriptionTerms,
    startDate: string
  ): Promise<SubscriptionRow & { gym: GymRow }> {
    await assertPlanFits(db, terms.planId, gym);
    const start = parseDateOnly(startDate);
    return db.gymSubscription.create({
      data: {
        gymId: gym.id,
        ...termsData(terms),
        status: 'trialing',
        startDate: start,
        currentPeriodEnd: start,
        nextPaymentDue: start,
      },
      include: includeGym,
    });
  },

  async create(
    ctx: PlatformContext,
    input: CreateGymSubscriptionValues
  ): Promise<GymSubscription> {
    const gym = await ctx.db.gym.findUnique({ where: { id: input.gymId } });
    if (!gym) {
      throw new NotFoundError('Gym not found.');
    }
    const existing = await ctx.db.gymSubscription.findFirst({
      where: { gymId: input.gymId },
    });
    if (existing) {
      throw new ConflictError('This gym already has a subscription.');
    }
    const row = await gymSubscriptionService.createFor(
      ctx.db,
      gym,
      input,
      input.startDate
    );
    return withUsage(ctx, row);
  },

  async update(
    ctx: PlatformContext,
    id: string,
    input: UpdateGymSubscriptionValues
  ): Promise<GymSubscription> {
    const current = await requireSubscription(ctx, id);
    await assertPlanFits(ctx.db, input.planId, current.gym);
    const row = await ctx.db.$transaction(async (tx) => {
      // Dropping the add-on ends the custom domain with it.
      if (input.customDomainPrice === null && current.gym.customDomain) {
        await tx.gym.update({
          where: { id: current.gymId },
          data: {
            customDomain: null,
            customDomainStatus: 'none',
            customDomainToken: null,
            customDomainVerifiedAt: null,
          },
        });
      }
      return tx.gymSubscription.update({
        where: { id },
        data: {
          ...termsData(input),
          // The fee that was already paid stays as it was.
          ...(current.setupFeePaidAt ? { setupFee: current.setupFee } : {}),
        },
        include: includeGym,
      });
    });
    return withUsage(ctx, row);
  },

  async setStatus(
    ctx: PlatformContext,
    id: string,
    status: 'active' | 'cancelled'
  ): Promise<GymSubscription> {
    await requireSubscription(ctx, id);
    const row = await ctx.db.gymSubscription.update({
      where: { id },
      data: { status },
      include: includeGym,
    });
    return withUsage(ctx, row);
  },

  // Settles exactly one billing period (plus the setup fee on the first payment) at the agreed prices.
  async recordPayment(
    ctx: PlatformContext,
    id: string,
    input: SubscriptionPaymentValues
  ): Promise<GymSubscription> {
    const subscription = await requireSubscription(ctx, id);
    if (subscription.status === 'cancelled') {
      throw new ValidationError('This subscription is cancelled.');
    }
    const due = amountDue(subscription);
    const setupFeeAmount = subscription.setupFeePaidAt
      ? 0
      : subscription.setupFee;

    let providerReference = '';
    // A bank transfer is recorded by the platform owner once the money has arrived.
    if (input.paymentMethod === 'bank_transfer') {
      providerReference = `BANK-${Date.now().toString(36).toUpperCase()}`;
    } else {
      const result = await chargePayment(input.paymentMethod, {
        amount: due.toNumber(),
        currency: subscription.gym.currency,
        clientId: subscription.gymId,
        description: `Gym subscription: ${subscription.planName}`,
        metadata: { subscriptionId: id, gymId: subscription.gymId },
      });
      if (result.status !== 'succeeded') {
        throw new ValidationError(result.message || 'Payment failed.');
      }
      providerReference = result.providerReference;
    }

    const paidThrough = advance(
      subscription.currentPeriodEnd,
      subscription.cycle
    );
    await ctx.db.$transaction(async (tx) => {
      // Conditional on the period we read, so two concurrent payments cannot both claim it.
      const claimed = await tx.gymSubscription.updateMany({
        where: { id, currentPeriodEnd: subscription.currentPeriodEnd },
        data: {
          status: 'active',
          currentPeriodEnd: paidThrough,
          nextPaymentDue: paidThrough,
          setupFeePaidAt: subscription.setupFeePaidAt ?? new Date(),
        },
      });
      if (claimed.count === 0) {
        throw new ConflictError(
          'The subscription changed while recording the payment. Please retry.'
        );
      }
      await tx.gymSubscriptionPayment.create({
        data: {
          subscriptionId: id,
          gymId: subscription.gymId,
          amount: due,
          setupFeeAmount,
          paymentMethod: input.paymentMethod,
          providerReference,
        },
      });
      // Paying up reopens a gym that was closed for non-payment, unless it is still past the grace period.
      if (paidThrough >= addDays(todayUtc(), -env.subscriptionGraceDays)) {
        await tx.gym.updateMany({
          where: { id: subscription.gymId, suspendedAt: { not: null } },
          data: { isActive: true, suspendedAt: null },
        });
      }
    });

    return withUsage(ctx, await requireSubscription(ctx, id));
  },

  // Closes the gyms whose subscription is unpaid beyond the grace period (a trial that never paid
  // counts too). Free subscriptions are never overdue. Safe to run again at any time.
  async suspendOverdue(
    ctx: Pick<PlatformContext, 'db'>,
    today: Date = todayUtc()
  ): Promise<SuspendOverdueResult> {
    const cutoff = addDays(today, -env.subscriptionGraceDays);
    const result = await ctx.db.gym.updateMany({
      where: {
        isActive: true,
        subscriptions: {
          some: {
            status: { in: ['trialing', 'active'] },
            nextPaymentDue: { lt: cutoff },
            OR: [
              { price: { gt: 0 } },
              { customDomainPrice: { gt: 0 } },
              { setupFeePaidAt: null, setupFee: { gt: 0 } },
            ],
          },
        },
      },
      data: { isActive: false, suspendedAt: new Date() },
    });
    return { suspended: result.count };
  },

  async listPayments(ctx: PlatformContext): Promise<GymSubscriptionPayment[]> {
    const rows = await ctx.db.gymSubscriptionPayment.findMany({
      include: { gym: true, subscription: true },
      orderBy: { paidAt: 'desc' },
      take: 200,
    });
    return rows.map(toPaymentDto);
  },

  // What the gym admin sees of the gym's own plan: terms, usage against the limits, recent payments
  // and where the gym is reached. Read only; the platform owner changes the terms.
  async mine(ctx: TenantContext): Promise<MyGymBilling> {
    const [gym, subscription, payments, locations] = await Promise.all([
      ctx.db.gym.findFirstOrThrow(),
      ctx.db.gymSubscription.findFirst({
        include: includeGym,
        orderBy: { createdAt: 'desc' },
      }),
      ctx.db.gymSubscriptionPayment.findMany({
        include: { gym: true, subscription: true },
        orderBy: { paidAt: 'desc' },
        take: 12,
      }),
      ctx.db.gymLocation.count({ where: { isActive: true } }),
    ]);
    return {
      subscription: subscription ? toDto(subscription, { locations }) : null,
      payments: payments.map(toPaymentDto),
      address: addressOf(gym, subscription?.customDomainPrice != null),
      checkoutMode: renewalCheckoutMode(),
      suspendedForNonPayment: gym.suspendedAt !== null,
    };
  },
};
