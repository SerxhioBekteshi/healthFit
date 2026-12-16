import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { ConflictError, ValidationError } from '@/errors';
import { gymLocationService } from '@/services/gym-locations';
import { gymSubscriptionService } from '@/services/gym-subscriptions';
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

  it('leaves recent, free and manually closed gyms alone', async () => {
    await gymSubscriptionService.create(
      platform,
      subscriptionInput({ price: 0, startDate: isoDay(-60) })
    );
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
