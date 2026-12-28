import { hashPassword } from 'better-auth/crypto';
import type { SignupRequest as RequestRow } from '@prisma/client';
import { createCredentialUser } from '@/auth/credentials';
import {
  AppError,
  ConflictError,
  NotFoundError,
  ValidationError,
  isUniqueViolation,
} from '@/errors';
import { sendMail } from '@/mail';
import { gymSubscriptionService } from '@/services/gym-subscriptions';
import { gymService } from '@/services/gyms';
import { assertOwnDomain } from '@/services/gyms/domains';
import { approvalEmail } from '@/services/signup-requests/approvalEmail';
import type { PlatformContext, PublicContext } from '@/tenant/context';
import { retryOnConflict } from '@/utils/transactions';
import type { SignupRequest } from '@gym/shared/types';
import { termsFromPlan } from '@gym/shared/validation/gym-subscriptions';
import {
  COUNTRY_CURRENCIES,
  COUNTRY_TIMEZONES,
  ownDomainFor,
} from '@gym/shared/validation/gyms';
import type {
  ApproveSignupRequestValues,
  SignupRequestValues,
} from '@gym/shared/validation/signup-requests';

// The same text for a pending request and an existing account, so the form says nothing more.
const EMAIL_IN_USE = 'A request or account with this email already exists.';

type RequestWithPlan = RequestRow & { plan: { name: string } | null };

const withPlan = { plan: { select: { name: true } } };

const toDto = (row: RequestWithPlan): SignupRequest => ({
  id: row.id,
  ownerName: row.ownerName,
  email: row.email,
  phone: row.phone,
  gymName: row.gymName,
  country: row.country,
  location: row.location,
  address: row.address,
  locationsCount: row.locationsCount,
  notes: row.notes,
  planId: row.planId,
  planName: row.plan?.name ?? null,
  cycle: row.cycle,
  subdomain: row.subdomain,
  customDomain: row.customDomain,
  status: row.status,
  reviewNote: row.reviewNote,
  reviewedAt: row.reviewedAt?.toISOString() ?? null,
  gymId: row.gymId,
  createdAt: row.createdAt.toISOString(),
});

const requirePending = async (
  ctx: PlatformContext,
  id: string
): Promise<RequestRow> => {
  const row = await ctx.db.signupRequest.findUnique({ where: { id } });
  if (!row) {
    throw new NotFoundError('Signup request not found.');
  }
  if (row.status !== 'pending') {
    throw new ConflictError('This request was already reviewed.');
  }
  return row;
};

// The chosen tier must be on sale and priced in the money of the owner's country; the addresses
// must be free, so the owner hears about a clash now rather than after the review.
const checkChoices = async (
  db: PublicContext['db'],
  input: SignupRequestValues,
  customDomain: string
): Promise<void> => {
  if (input.planId) {
    const plan = await db.platformPlan.findUnique({
      where: { id: input.planId },
    });
    if (!plan || !plan.isActive) {
      throw new NotFoundError('Plan not found.');
    }
    if (plan.currency !== COUNTRY_CURRENCIES[input.country]) {
      throw new ValidationError(
        "This plan is in a different currency than your country's."
      );
    }
  }
  if (customDomain) {
    assertOwnDomain(customDomain);
  }
  const taken = [
    ...(input.subdomain ? [{ subdomain: input.subdomain }] : []),
    ...(customDomain ? [{ customDomain }] : []),
  ];
  if (
    taken.length > 0 &&
    (await db.gym.findFirst({ where: { OR: taken }, select: { id: true } }))
  ) {
    throw new ConflictError('That subdomain or domain is already in use.');
  }
};

export const signupRequestService = {
  // Anonymous: stores the application with a hashed password; no account exists until approval.
  async submit(ctx: PublicContext, input: SignupRequestValues): Promise<void> {
    const email = input.email.toLowerCase();
    const passwordHash = await hashPassword(input.password);
    const customDomain = input.ownDomain ? ownDomainFor(input.gymName) : '';
    await checkChoices(ctx.db, input, customDomain);

    await retryOnConflict(() =>
      ctx.db.$transaction(
        async (tx) => {
          const account = await tx.user.findUnique({
            where: { email },
            select: { id: true },
          });
          const pending = await tx.signupRequest.findFirst({
            where: { email, status: 'pending' },
            select: { id: true },
          });
          if (account || pending) {
            throw new ConflictError(EMAIL_IN_USE);
          }
          await tx.signupRequest.create({
            data: {
              ownerName: input.ownerName,
              email,
              phone: input.phone,
              passwordHash,
              gymName: input.gymName,
              country: input.country,
              location: input.location,
              address: input.address,
              locationsCount: input.locationsCount,
              notes: input.notes,
              planId: input.planId,
              cycle: input.cycle,
              subdomain: input.subdomain,
              customDomain,
            },
          });
        },
        { isolationLevel: 'Serializable' }
      )
    );
  },

  async list(ctx: PlatformContext): Promise<SignupRequest[]> {
    const rows = await ctx.db.signupRequest.findMany({
      include: withPlan,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toDto);
  },

  // Creates the gym (with its default timetable and location) and the owner's admin account. The
  // platform picks the gym's subdomain and may start it on a tier, which creates the subscription
  // with its setup fee and limits in the same step. With the add-on the gym also gets its own
  // domain, built from its name.
  async approve(
    ctx: PlatformContext,
    id: string,
    input: ApproveSignupRequestValues = { subdomain: '', subscription: null }
  ): Promise<SignupRequest> {
    const request = await requirePending(ctx, id);
    const plan = input.subscription
      ? await ctx.db.platformPlan.findUnique({
          where: { id: input.subscription.planId },
        })
      : null;
    if (input.subscription && (!plan || !plan.isActive)) {
      throw new NotFoundError('Plan not found.');
    }
    const customDomain = input.subscription?.customDomain
      ? ownDomainFor(request.gymName)
      : '';

    let row: RequestWithPlan;
    try {
      row = await ctx.db.$transaction(async (tx) => {
        const claimed = await tx.signupRequest.updateMany({
          where: { id, status: 'pending' },
          data: { status: 'approved', reviewedAt: new Date() },
        });
        if (claimed.count === 0) {
          throw new ConflictError('This request was already reviewed.');
        }
        const taken = await tx.user.findUnique({
          where: { email: request.email },
          select: { id: true },
        });
        if (taken) {
          throw new ConflictError('An account with this email already exists.');
        }

        const gym = await gymService.createWithin(tx, {
          name: request.gymName,
          location: request.location,
          country: request.country,
          businessHours: 'Mon-Sun 06:00-23:00',
          opensAt: '06:00',
          closesAt: '23:00',
          timezone: COUNTRY_TIMEZONES[request.country],
          logoUrl: '',
          address: request.address,
          contactEmail: request.email,
          contactPhone: request.phone,
          subdomain: input.subdomain,
          customDomain: '',
        });
        if (input.subscription && plan) {
          await gymSubscriptionService.createFor(
            tx,
            gym,
            termsFromPlan(
              {
                id: plan.id,
                name: plan.name,
                monthlyPrice: plan.monthlyPrice.toNumber(),
                yearlyPrice: plan.yearlyPrice.toNumber(),
                setupFee: plan.setupFee.toNumber(),
                customDomainMonthlyPrice:
                  plan.customDomainMonthlyPrice.toNumber(),
                maxLocations: plan.maxLocations,
              },
              input.subscription.cycle,
              input.subscription.customDomain
            ),
            input.subscription.startDate
          );
        }
        if (customDomain) {
          await gymService.setCustomDomainWithin(tx, gym, customDomain);
        }
        await createCredentialUser(tx, {
          name: request.ownerName,
          email: request.email,
          passwordHash: request.passwordHash,
          role: 'gym_admin',
          gymId: gym.id,
        });
        return tx.signupRequest.update({
          where: { id },
          data: { gymId: gym.id },
          include: withPlan,
        });
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictError('That subdomain or domain is already in use.');
      }
      throw error;
    }
    try {
      await sendMail(approvalEmail(request.ownerName, request.gymName, request.email));
    } catch (error) {
      console.error(
        `[mail] approval notification failed for request ${id}:`,
        error instanceof Error ? error.message : String(error)
      );
      throw new AppError(
        'The gym and login were created, but the approval email could not be sent. Do not approve the request again; contact the owner directly.',
        503,
        'APPROVED_EMAIL_FAILED'
      );
    }
    return toDto(row);
  },

  async reject(
    ctx: PlatformContext,
    id: string,
    note: string
  ): Promise<SignupRequest> {
    await requirePending(ctx, id);
    const claimed = await ctx.db.signupRequest.updateMany({
      where: { id, status: 'pending' },
      data: { status: 'rejected', reviewNote: note, reviewedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new ConflictError('This request was already reviewed.');
    }
    const row = await ctx.db.signupRequest.findUniqueOrThrow({
      where: { id },
      include: withPlan,
    });
    return toDto(row);
  },
};
