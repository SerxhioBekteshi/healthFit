import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Request } from 'express';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import { ConflictError, ForbiddenError, ValidationError } from '@/errors';
import { gymLocationService } from '@/services/gym-locations';
import { gymSubscriptionService } from '@/services/gym-subscriptions';
import { subscriptionCheckoutService } from '@/services/gym-subscriptions/checkout';
import { renewalCheckoutMode } from '@/services/gym-subscriptions/checkout';
import { env } from '@/config/env';
import { getSessionUser } from '@/tenant/session';
import { requireTenant } from '@/tenant/context';

vi.mock('@/tenant/session', () => ({ getSessionUser: vi.fn() }));
import { platformPlanService } from '@/services/platform-plans';
import { gymService } from '@/services/gyms';
import type { PlatformContext, TenantContext } from '@/tenant/context';
import { createTenantDb } from '@/tenant/scopedDb';
import {
  termsFromPlan,
  type CreateGymSubscriptionValues,
} from '@gym/shared/validation/gym-subscriptions';

const prisma = new PrismaClient();

const platform: PlatformContext = {
  user: {
    id: 'owner',
    email: 'owner@test.dev',
    name: 'Owner',
    role: 'super_admin',
    gymId: null,
  },
  db: prisma,
};

const isoDay = (offsetDays: number): string =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

let gymId: string;

const adminOf = (id: string): TenantContext => ({
  user: {
    id: `admin-${id}`,
    email: 'admin@test.dev',
    name: 'Admin',
    role: 'gym_admin',
    gymId: id,
  },
  role: 'gym_admin',
  gymId: id,
  clientId: null,
  db: createTenantDb(prisma, id),
});

const subscriptionInput = (
  overrides: Partial<CreateGymSubscriptionValues> = {}
): CreateGymSubscriptionValues => ({
  gymId,
  planId: null,
  planName: 'Pro',
  cycle: 'monthly',
  price: 100,
  setupFee: 0,
  maxLocations: null,
  customDomainPrice: null,
  startDate: isoDay(0),
  ...overrides,
});

const wipe = async (): Promise<void> => {
  await prisma.gymSubscriptionPayment.deleteMany();
  await prisma.gymSubscription.deleteMany();
  await prisma.platformPlan.deleteMany();
  await prisma.gymLocation.deleteMany();
  await prisma.client.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.gym.deleteMany();
};

beforeEach(async () => {
  expect(process.env.DATABASE_URL).toContain('gym_app_test');
  await wipe();
  gymId = (await prisma.gym.create({ data: { name: 'Alpha' } })).id;
});

afterAll(async () => {
  await wipe();
  await prisma.$disconnect();
});

describe('subscription setup fee and add-on', () => {
  it('charges the setup fee and the add-on with the first period only', async () => {
    const created = await gymSubscriptionService.create(
      platform,
      subscriptionInput({ setupFee: 300, customDomainPrice: 20 })
    );
    expect(created.amountDue).toBe(420);
    expect(created.setupFeePaid).toBe(false);

    const first = await gymSubscriptionService.recordPayment(
      platform,
      created.id,
      { paymentMethod: 'bank_transfer' }
    );
    expect(first.setupFeePaid).toBe(true);
    expect(first.amountDue).toBe(120);

    await gymSubscriptionService.recordPayment(platform, created.id, {
      paymentMethod: 'bank_transfer',
    });
    const payments = await gymSubscriptionService.listPayments(platform);
    expect(payments.map((p) => [p.amount, p.setupFeeAmount]).sort()).toEqual([
      [120, 0],
      [420, 300],
    ]);
  });

  describe('gym-admin card renewal', () => {
    const gateway = () => ({
      create: vi.fn(async (_params: Stripe.Checkout.SessionCreateParams, _idempotencyKey: string) => ({
        id: 'cs_test_renewal',
        url: 'https://checkout.stripe.com/test',
      })),
      retrieve: vi.fn(async (_id: string) => ({
        status: 'open' as const,
        url: 'https://checkout.stripe.com/test',
      })),
      constructEvent: vi.fn((_payload: Buffer, _signature: string): Stripe.Event => {
        throw new Error('No signed event configured.');
      }),
    });

    describe('development demo renewal', () => {
      const original = {
        nodeEnv: env.nodeEnv,
        stripeSecretKey: env.stripeSecretKey,
        stripeWebhookSecret: env.stripeWebhookSecret,
      };
      beforeEach(() => {
        env.nodeEnv = 'development';
        env.stripeSecretKey = '';
        env.stripeWebhookSecret = '';
      });
      afterEach(() => Object.assign(env, original));

      it('records exactly one due recurring period without setup fee or provider charge', async () => {
        const created = await gymSubscriptionService.create(platform, subscriptionInput({
          setupFee: 300,
          customDomainPrice: 20,
          startDate: isoDay(-47),
        }));
        const ctx = adminOf(gymId);
        const card = { brand: 'visa' as const, last4: '4242' };
        await expect(subscriptionCheckoutService.demoRenew(ctx, card)).rejects.toBeInstanceOf(ConflictError);
        await gymSubscriptionService.recordPayment(platform, created.id, { paymentMethod: 'bank_transfer' });
        expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({ suspended: 1 });

        await subscriptionCheckoutService.demoRenew(ctx, card);
        const payments = await prisma.gymSubscriptionPayment.findMany({ where: { gymId }, orderBy: { paidAt: 'asc' } });
        expect(payments).toHaveLength(2);
        expect(payments[1].amount.toNumber()).toBe(120);
        expect(payments[1].setupFeeAmount.toNumber()).toBe(0);
        expect(payments[1].providerReference).toMatch(/^DEMO-VISA-4242-/);
        expect((await gymSubscriptionService.mine(ctx)).subscription?.renewalAvailable).toBe(false);
        expect(await prisma.gym.findUniqueOrThrow({ where: { id: gymId } })).toMatchObject({
          isActive: true,
          suspendedAt: null,
        });
        await expect(subscriptionCheckoutService.demoRenew(ctx, card)).rejects.toBeInstanceOf(ConflictError);
        expect(await prisma.gymSubscriptionPayment.count({ where: { gymId } })).toBe(2);
      });

      it('blocks another gym and rejects the demo in production or when Stripe is configured', async () => {
        const created = await gymSubscriptionService.create(platform, subscriptionInput({
          setupFee: 100,
          startDate: isoDay(-35),
        }));
        await gymSubscriptionService.recordPayment(platform, created.id, { paymentMethod: 'bank_transfer' });
        const other = await prisma.gym.create({ data: { name: 'Other' } });
        const card = { brand: 'mastercard' as const, last4: '4444' };
        await expect(subscriptionCheckoutService.demoRenew(adminOf(other.id), card)).rejects.toThrow('Subscription not found.');

        try {
          env.nodeEnv = 'production';
          expect(renewalCheckoutMode()).toBe('unavailable');
          await expect(subscriptionCheckoutService.demoRenew(adminOf(gymId), card)).rejects.toBeInstanceOf(ForbiddenError);
          env.nodeEnv = 'development';
          env.stripeSecretKey = 'sk_test_configured';
          env.stripeWebhookSecret = 'whsec_configured';
          expect(renewalCheckoutMode()).toBe('stripe');
          await expect(subscriptionCheckoutService.demoRenew(adminOf(gymId), card)).rejects.toBeInstanceOf(ForbiddenError);
        } finally {
          Object.assign(env, original);
        }
        expect(await prisma.gymSubscriptionPayment.count({ where: { gymId } })).toBe(1);
      });
    });

    it('only offers a due, already-paid period to the owning gym and quotes no setup fee', async () => {
      const subscription = await gymSubscriptionService.create(
        platform,
        subscriptionInput({ setupFee: 300, customDomainPrice: 20, startDate: isoDay(-35) })
      );
      const provider = gateway();
      const admin = adminOf(gymId);
      await expect(subscriptionCheckoutService.start(admin, provider)).rejects.toBeInstanceOf(ConflictError);
      await gymSubscriptionService.recordPayment(platform, subscription.id, { paymentMethod: 'bank_transfer' });
      const other = await prisma.gym.create({ data: { name: 'Other' } });
      await expect(subscriptionCheckoutService.start(adminOf(other.id), provider)).rejects.toThrow('Subscription not found.');

      expect((await gymSubscriptionService.mine(admin)).subscription).toMatchObject({
        amountDue: 120,
        renewalAvailable: true,
      });
      expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
        suspended: 0,
      });
      expect(await subscriptionCheckoutService.start(admin, provider)).toEqual({
        url: 'https://checkout.stripe.com/test',
      });
      expect(provider.create).toHaveBeenCalledOnce();
      const params = provider.create.mock.calls[0][0];
      expect(params.allowed_payment_method_types).toEqual(['card']);
      expect(params.line_items?.[0]?.price_data?.unit_amount).toBe(12000);
      expect(params.success_url).toContain('session_id={CHECKOUT_SESSION_ID}');
      expect(await subscriptionCheckoutService.start(admin, provider)).toEqual({
        url: 'https://checkout.stripe.com/test',
      });
      expect(provider.create).toHaveBeenCalledOnce();
    });

    it('settles only a signed, paid, matching checkout once', async () => {
      const subscription = await gymSubscriptionService.create(
        platform,
        subscriptionInput({ setupFee: 300, customDomainPrice: 20, startDate: isoDay(-47) })
      );
      await gymSubscriptionService.recordPayment(platform, subscription.id, { paymentMethod: 'bank_transfer' });
      expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({ suspended: 1 });
      const admin = adminOf(gymId);
      const provider = gateway();
      await subscriptionCheckoutService.start(admin, provider);
      const checkout = await prisma.gymSubscriptionCheckout.findFirstOrThrow({ where: { gymId } });
      const event = (amount: number, status: 'paid' | 'unpaid' = 'paid') => ({
        type: 'checkout.session.completed',
        data: {
          object: {
            id: checkout.sessionId,
            client_reference_id: checkout.id,
            payment_status: status,
            amount_total: amount,
            currency: 'all',
          },
        },
      }) as Stripe.Event;
      const payload = Buffer.from('{}');
      provider.constructEvent.mockImplementation(() => event(11999));
      await expect(subscriptionCheckoutService.webhook(payload, 'signed', prisma, provider)).rejects.toBeInstanceOf(ValidationError);
      expect((await gymSubscriptionService.mine(admin)).subscription?.renewalAvailable).toBe(true);

      provider.constructEvent.mockImplementation(() => event(12000, 'unpaid'));
      await subscriptionCheckoutService.webhook(payload, 'signed', prisma, provider);
      expect((await gymSubscriptionService.mine(admin)).subscription?.renewalAvailable).toBe(true);

      provider.constructEvent.mockImplementation(() => event(12000));
      await subscriptionCheckoutService.webhook(payload, 'signed', prisma, provider);
      await subscriptionCheckoutService.webhook(payload, 'signed', prisma, provider);
      const stripe = new Stripe('sk_test_unused');
      const signedPayload = Buffer.from(JSON.stringify(event(12000)));
      const signedProvider = {
        ...provider,
        constructEvent: (body: Buffer, signature: string) =>
          stripe.webhooks.constructEvent(body, signature, 'whsec_test'),
      };
      await expect(
        subscriptionCheckoutService.webhook(signedPayload, 'invalid', prisma, signedProvider)
      ).rejects.toBeInstanceOf(ValidationError);
      const signature = stripe.webhooks.generateTestHeaderString({
        payload: signedPayload.toString(),
        secret: 'whsec_test',
      });
      await subscriptionCheckoutService.webhook(signedPayload, signature, prisma, signedProvider);
      const payments = await prisma.gymSubscriptionPayment.findMany({ where: { gymId } });
      expect(payments).toHaveLength(2);
      const renewal = payments.find((row) => row.providerReference === checkout.sessionId);
      expect(renewal?.paymentMethod).toBe('card');
      expect(renewal?.setupFeeAmount.toNumber()).toBe(0);
      expect((await gymSubscriptionService.mine(admin)).subscription?.renewalAvailable).toBe(false);
      expect(await prisma.gym.findUniqueOrThrow({ where: { id: gymId } })).toMatchObject({
        isActive: true,
        suspendedAt: null,
      });
    });
  });

  it('keeps a paid setup fee when the terms change and ends the domain with the add-on', async () => {
    const created = await gymSubscriptionService.create(
      platform,
      subscriptionInput({ setupFee: 300, customDomainPrice: 20 })
    );
    await gymSubscriptionService.recordPayment(platform, created.id, {
      paymentMethod: 'bank_transfer',
    });
    await prisma.gym.update({
      where: { id: gymId },
      data: { customDomain: 'alpha.com', customDomainStatus: 'verified' },
    });

    const updated = await gymSubscriptionService.update(platform, created.id, {
      ...subscriptionInput({ setupFee: 0, customDomainPrice: null }),
    });
    expect(updated.setupFee).toBe(300);
    expect(updated.customDomainPrice).toBeNull();
    const gym = await prisma.gym.findUniqueOrThrow({ where: { id: gymId } });
    expect(gym).toMatchObject({
      customDomain: null,
      customDomainStatus: 'none',
    });
  });

  it('only accepts a plan in the gym currency and copies its terms', async () => {
    const plan = await platformPlanService.create(platform, {
      name: 'Starter',
      currency: 'ALL',
      monthlyPrice: 5000,
      yearlyPrice: 50000,
      setupFee: 10000,
      customDomainMonthlyPrice: 1000,
      maxLocations: 1,
    });
    const terms = termsFromPlan(plan, 'yearly', true);
    expect(terms).toMatchObject({
      price: 50000,
      customDomainPrice: 12000,
      maxLocations: 1,
    });

    const created = await gymSubscriptionService.create(platform, {
      ...subscriptionInput(),
      ...terms,
    });
    expect(created).toMatchObject({ planId: plan.id, setupFee: 10000 });

    await prisma.gymSubscription.deleteMany();
    await prisma.gym.update({
      where: { id: gymId },
      data: { currency: 'EUR' },
    });
    await expect(
      gymSubscriptionService.create(platform, {
        ...subscriptionInput(),
        ...terms,
      })
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

describe("the gym admin's own billing", () => {
  it('shows the plan, usage, payments and address, and only of its own gym', async () => {
    const other = await prisma.gym.create({ data: { name: 'Other' } });
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ setupFee: 300, customDomainPrice: 20 })
    );
    await gymSubscriptionService.create(platform, {
      ...subscriptionInput({ price: 999 }),
      gymId: other.id,
    });
    await gymLocationService.createDefault(prisma, {
      id: gymId,
      address: 'x',
      location: 'y',
      contactPhone: '',
    });

    const mine = await gymSubscriptionService.mine(adminOf(gymId));
    expect(mine.subscription).toMatchObject({
      gymId,
      amountDue: 420,
      setupFee: 300,
      locations: 1,
    });
    expect(mine.payments).toEqual([]);
    expect(mine.address).toMatchObject({
      customDomainAddon: true,
      customDomainStatus: 'none',
    });

    const none = await gymSubscriptionService.mine(adminOf(other.id));
    expect(none.subscription?.price).toBe(999);
    expect(none.address.customDomainAddon).toBe(false);
  });

  it('lets the admin verify its own domain only when the DNS record exists', async () => {
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ customDomainPrice: 20 })
    );
    await prisma.gym.update({
      where: { id: gymId },
      data: {
        customDomain: 'alpha-gym.com',
        customDomainStatus: 'pending',
        customDomainToken: 'token123',
      },
    });
    const admin = adminOf(gymId);

    await expect(
      gymService.verifyOwnDomain(admin, async () => [])
    ).rejects.toBeInstanceOf(ValidationError);

    const verified = await gymService.verifyOwnDomain(admin, async () => [
      ['healthfit-verify=token123'],
    ]);
    expect(verified).toMatchObject({
      customDomainStatus: 'verified',
      host: 'alpha-gym.com',
    });
  });
});

describe('closing unpaid gyms', () => {
  const overdue = async (price = 100) => {
    const created = await gymSubscriptionService.create(
      platform,
      subscriptionInput({ price, startDate: isoDay(-30) })
    );
    return created;
  };

  it('closes a gym past the grace period and lets a payment reopen it', async () => {
    const created = await overdue();
    expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
      suspended: 1,
    });
    let gym = await prisma.gym.findUniqueOrThrow({ where: { id: gymId } });
    expect(gym.isActive).toBe(false);
    expect(gym.suspendedAt).not.toBeNull();
    expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
      suspended: 0,
    });

    // The period started 30 days ago, so one monthly payment brings it up to date.
    await gymSubscriptionService.recordPayment(platform, created.id, {
      paymentMethod: 'bank_transfer',
    });
    gym = await prisma.gym.findUniqueOrThrow({ where: { id: gymId } });
    expect(gym).toMatchObject({ isActive: true, suspendedAt: null });
  });

  it('keeps services active for fourteen full days after the due date and closes on day fifteen', async () => {
    const dueDate = isoDay(-14);
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ startDate: dueDate })
    );
    expect((await gymSubscriptionService.mine(adminOf(gymId))).subscription).toMatchObject({
      paymentOverdue: true,
      status: 'trialing',
    });
    const today = new Date(`${isoDay(0)}T00:00:00.000Z`);
    expect(await gymSubscriptionService.suspendOverdue(platform, today)).toEqual({
      suspended: 0,
    });
    expect((await prisma.gym.findUniqueOrThrow({ where: { id: gymId } })).isActive).toBe(true);
    expect(await gymSubscriptionService.suspendOverdue(platform, new Date(today.getTime() + 86_400_000))).toEqual({
      suspended: 1,
    });
    expect((await prisma.gym.findUniqueOrThrow({ where: { id: gymId } })).isActive).toBe(false);
  });

  it('denies suspended members and ordinary owner routes but lets the owner reach billing', async () => {
    await prisma.gym.update({
      where: { id: gymId },
      data: { isActive: false, suspendedAt: new Date() },
    });
    const request = {} as Request;
    vi.mocked(getSessionUser).mockResolvedValue(adminOf(gymId).user);
    await expect(requireTenant(request, ['gym_admin'])).rejects.toBeInstanceOf(ForbiddenError);
    await expect(requireTenant(request, ['gym_admin'], true)).resolves.toMatchObject({
      gymId,
      role: 'gym_admin',
    });

    vi.mocked(getSessionUser).mockResolvedValue({
      ...adminOf(gymId).user,
      role: 'client',
    });
    await expect(requireTenant(request, ['client'], true)).rejects.toBeInstanceOf(ForbiddenError);
    await prisma.gym.update({
      where: { id: gymId },
      data: { suspendedAt: null },
    });
    vi.mocked(getSessionUser).mockResolvedValue(adminOf(gymId).user);
    await expect(requireTenant(request, ['gym_admin'], true)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('leaves recent, free and manually closed gyms alone', async () => {
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ price: 0, startDate: isoDay(-60) })
    );
    expect((await gymSubscriptionService.mine(adminOf(gymId))).subscription?.paymentOverdue).toBe(false);
    expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
      suspended: 0,
    });

    await prisma.gymSubscription.deleteMany();
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ startDate: isoDay(-2) })
    );
    expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
      suspended: 0,
    });
  });

  it('still suspends when only an unpaid setup fee or domain add-on is due', async () => {
    const created = await gymSubscriptionService.create(
      platform,
      subscriptionInput({ price: 0, setupFee: 50, startDate: isoDay(-20) })
    );
    expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
      suspended: 1,
    });
    await prisma.gym.update({
      where: { id: gymId },
      data: { isActive: true, suspendedAt: null },
    });
    await gymSubscriptionService.update(platform, created.id, {
      planId: null,
      planName: 'Pro',
      cycle: 'monthly',
      price: 0,
      setupFee: 0,
      maxLocations: null,
      customDomainPrice: 10,
    });
    expect(await gymSubscriptionService.suspendOverdue(platform)).toEqual({
      suspended: 1,
    });
  });

  it('clears the suspension when the platform opens the gym by hand', async () => {
    await overdue();
    await gymSubscriptionService.suspendOverdue(platform);
    const gym = await gymService.setActive(platform, gymId, true);
    expect(gym.suspendedForNonPayment).toBe(false);
    expect(gym.isActive).toBe(true);
  });
});

describe('plan limits', () => {
  it('stops adding locations past the plan', async () => {
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ maxLocations: 1 })
    );
    const admin = adminOf(gymId);

    await gymLocationService.createDefault(prisma, {
      id: gymId,
      address: 'x',
      location: 'y',
      contactPhone: '',
    });
    await expect(
      gymLocationService.create(admin, {
        name: 'Second',
        address: 'Other 1',
        phone: '',
        latitude: 41.3,
        longitude: 19.8,
        mapUrl: '',
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
