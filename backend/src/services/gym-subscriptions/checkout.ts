import Stripe from 'stripe';
import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { env } from '@/config/env';
import { prisma } from '@/db/client';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '@/errors';
import type { TenantContext } from '@/tenant/context';
import { addDays, addMonths, todayUtc } from '@/utils/dates';
import type { CardSummary } from '@gym/shared/types';
import { amountDue } from './terms';

interface CheckoutGateway {
  create: (
    params: Stripe.Checkout.SessionCreateParams,
    idempotencyKey: string
  ) => Promise<Pick<Stripe.Checkout.Session, 'id' | 'url'>>;
  retrieve: (
    id: string
  ) => Promise<Pick<Stripe.Checkout.Session, 'status' | 'url'>>;
  constructEvent: (payload: Buffer, signature: string) => Stripe.Event;
}

const stripe = (): CheckoutGateway => {
  if (!env.stripeSecretKey || !env.stripeWebhookSecret) {
    throw new ValidationError('Card checkout is not configured for this platform.');
  }
  const provider = new Stripe(env.stripeSecretKey);
  return {
    create: (params, idempotencyKey) =>
      provider.checkout.sessions.create(params, { idempotencyKey }),
    retrieve: (id) => provider.checkout.sessions.retrieve(id),
    constructEvent: (payload, signature) =>
      provider.webhooks.constructEvent(payload, signature, env.stripeWebhookSecret),
  };
};

const advance = (date: Date, cycle: 'monthly' | 'yearly'): Date =>
  addMonths(date, cycle === 'monthly' ? 1 : 12);

export const renewalCheckoutMode = (): 'demo' | 'stripe' | 'unavailable' => {
  if (env.stripeSecretKey && env.stripeWebhookSecret) return 'stripe';
  return env.nodeEnv === 'development' && !env.stripeSecretKey && !env.stripeWebhookSecret
    ? 'demo'
    : 'unavailable';
};

export const subscriptionCheckoutService = {
  async demoRenew(ctx: TenantContext, card: CardSummary): Promise<void> {
    if (renewalCheckoutMode() !== 'demo') {
      throw new ForbiddenError('Demo card payments are only available in development without Stripe.');
    }
    await ctx.db.$transaction(async (tx) => {
      const subscription = await tx.gymSubscription.findFirst();
      if (!subscription) throw new NotFoundError('Subscription not found.');
      if (
        subscription.status !== 'active' ||
        !subscription.setupFeePaidAt ||
        subscription.nextPaymentDue > todayUtc()
      ) {
        throw new ConflictError('A paid subscription renewal is not due yet.');
      }
      const due = amountDue(subscription);
      if (!due.gt(0)) throw new ValidationError('There is nothing to pay.');
      const existingCheckout = await tx.gymSubscriptionCheckout.findFirst({
        where: {
          subscriptionId: subscription.id,
          periodEnd: subscription.currentPeriodEnd,
          sessionId: { not: null },
        },
      });
      if (existingCheckout) {
        throw new ConflictError('A real card checkout already exists for this period.');
      }
      const paidThrough = advance(subscription.currentPeriodEnd, subscription.cycle);
      const claimed = await tx.gymSubscription.updateMany({
        where: {
          id: subscription.id,
          status: 'active',
          setupFeePaidAt: { not: null },
          currentPeriodEnd: subscription.currentPeriodEnd,
          nextPaymentDue: { lte: todayUtc() },
          price: subscription.price,
          customDomainPrice: subscription.customDomainPrice,
          cycle: subscription.cycle,
        },
        data: { currentPeriodEnd: paidThrough, nextPaymentDue: paidThrough },
      });
      if (!claimed.count) {
        throw new ConflictError('The subscription changed while recording the payment. Please retry.');
      }
      await tx.gymSubscriptionPayment.create({
        data: {
          gymId: ctx.gymId,
          subscriptionId: subscription.id,
          amount: due,
          setupFeeAmount: 0,
          paymentMethod: 'card',
          providerReference: `DEMO-${card.brand.toUpperCase()}-${card.last4}-${randomUUID()}`,
        },
      });
      if (paidThrough >= addDays(todayUtc(), -env.subscriptionGraceDays)) {
        await tx.gym.updateMany({
          where: { id: ctx.gymId, suspendedAt: { not: null } },
          data: { isActive: true, suspendedAt: null },
        });
      }
    });
  },

  async start(
    ctx: TenantContext,
    provider: CheckoutGateway = stripe()
  ): Promise<{ url: string }> {
    const subscription = await ctx.db.gymSubscription.findFirst({
      include: { gym: true },
    });
    if (!subscription) throw new NotFoundError('Subscription not found.');
    if (
      subscription.status !== 'active' ||
      !subscription.setupFeePaidAt ||
      subscription.nextPaymentDue > todayUtc()
    ) {
      throw new ConflictError('A paid subscription renewal is not due yet.');
    }

    const due = amountDue(subscription);
    if (!due.gt(0)) throw new ValidationError('There is nothing to pay.');
    const checkout = await ctx.db.gymSubscriptionCheckout.upsert({
      where: {
        subscriptionId_periodEnd: {
          subscriptionId: subscription.id,
          periodEnd: subscription.currentPeriodEnd,
        },
      },
      create: {
        gymId: ctx.gymId,
        subscriptionId: subscription.id,
        periodEnd: subscription.currentPeriodEnd,
        amount: due,
        currency: subscription.gym.currency,
      },
      update: {},
    });
    if (
      !checkout.amount.equals(due) ||
      checkout.currency !== subscription.gym.currency
    ) {
      throw new ConflictError('The subscription price changed. Contact the platform about this renewal.');
    }

    let attempt = checkout.attempt;
    if (checkout.sessionId) {
      const current = await provider.retrieve(checkout.sessionId);
      if (current.status === 'open' && current.url) return { url: current.url };
      if (current.status !== 'expired') {
        throw new ConflictError('This payment is being confirmed. Please refresh your billing page.');
      }
      const claim = await ctx.db.gymSubscriptionCheckout.updateMany({
        where: { id: checkout.id, attempt, sessionId: checkout.sessionId },
        data: { attempt: { increment: 1 }, sessionId: null },
      });
      if (!claim.count) throw new ConflictError('A checkout is already being prepared. Please retry.');
      attempt += 1;
    }

    const session = await provider.create(
      {
        mode: 'payment',
        allowed_payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: checkout.currency.toLowerCase(),
            unit_amount: due.mul(100).toNumber(),
            product_data: { name: `HealthFIT ${subscription.planName} subscription renewal` },
          },
          quantity: 1,
        }],
        client_reference_id: checkout.id,
        success_url: `${env.webOrigin}/plan-billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.webOrigin}/plan-billing?checkout=cancelled`,
      },
      `${checkout.id}:${attempt}`
    );
    if (!session.url) throw new ValidationError('The payment provider did not return a checkout URL.');
    const saved = await ctx.db.gymSubscriptionCheckout.updateMany({
      where: { id: checkout.id, attempt, sessionId: null },
      data: { sessionId: session.id },
    });
    if (!saved.count) throw new ConflictError('A checkout is already being prepared. Please retry.');
    return { url: session.url };
  },

  async webhook(
    payload: Buffer,
    signature: string,
    db: PrismaClient = prisma,
    provider: CheckoutGateway = stripe()
  ): Promise<void> {
    let event: Stripe.Event;
    try {
      event = provider.constructEvent(payload, signature);
    } catch {
      throw new ValidationError('Invalid payment webhook signature.');
    }
    if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded') return;
    const session = event.data.object;
    if (session.payment_status !== 'paid') return;
    const checkout = await db.gymSubscriptionCheckout.findUnique({
      where: { sessionId: session.id },
    });
    if (!checkout) throw new NotFoundError('Payment checkout not found.');
    if (
      session.client_reference_id !== checkout.id ||
      session.amount_total !== checkout.amount.mul(100).toNumber() ||
      session.currency?.toUpperCase() !== checkout.currency
    ) {
      throw new ValidationError('The paid checkout does not match the subscription.');
    }

    await db.$transaction(async (tx) => {
      const existing = await tx.gymSubscriptionPayment.findFirst({
        where: { providerReference: session.id, subscriptionId: checkout.subscriptionId },
      });
      if (existing) return;
      const subscription = await tx.gymSubscription.findUnique({
        where: { id: checkout.subscriptionId },
      });
      if (
        !subscription ||
        subscription.gymId !== checkout.gymId ||
        subscription.status !== 'active' ||
        !subscription.setupFeePaidAt ||
        subscription.currentPeriodEnd.getTime() !== checkout.periodEnd.getTime() ||
        !amountDue(subscription).equals(checkout.amount)
      ) {
        throw new ConflictError('The subscription changed after the card payment. A refund or manual review is required.');
      }
      const paidThrough = advance(subscription.currentPeriodEnd, subscription.cycle);
      const claimed = await tx.gymSubscription.updateMany({
        where: { id: subscription.id, currentPeriodEnd: checkout.periodEnd, status: 'active' },
        data: { currentPeriodEnd: paidThrough, nextPaymentDue: paidThrough },
      });
      if (!claimed.count) throw new ConflictError('The subscription period was already settled.');
      await tx.gymSubscriptionPayment.create({
        data: {
          subscriptionId: subscription.id,
          gymId: checkout.gymId,
          amount: checkout.amount,
          setupFeeAmount: 0,
          paymentMethod: 'card',
          providerReference: session.id,
        },
      });
      if (paidThrough >= addDays(todayUtc(), -env.subscriptionGraceDays)) {
        await tx.gym.updateMany({
          where: { id: checkout.gymId, suspendedAt: { not: null } },
          data: { isActive: true, suspendedAt: null },
        });
      }
    });
  },
};
