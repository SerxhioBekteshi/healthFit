import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { ForbiddenError } from '@/errors';
import { gymThemeService } from '@/services/gym-themes';
import type { TenantContext } from '@/tenant/context';
import { createTenantDb } from '@/tenant/scopedDb';

const prisma = new PrismaClient();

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

const subscribe = (customDomainPrice: string | null) =>
  prisma.gymSubscription.create({
    data: {
      gymId,
      planName: 'Pro',
      cycle: 'monthly',
      price: '100.00',
      customDomainPrice,
      status: 'active',
      startDate: new Date(),
      currentPeriodEnd: new Date(),
      nextPaymentDue: new Date(),
    },
  });

const wipe = async (): Promise<void> => {
  await prisma.gymSubscription.deleteMany();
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

describe('gym colours', () => {
  it('start as the default and cannot be changed without the own-domain add-on', async () => {
    await subscribe(null);
    const admin = adminOf(gymId);

    expect(await gymThemeService.get(admin)).toEqual({
      themeId: 'default',
      available: false,
    });
    await expect(
      gymThemeService.update(admin, { themeId: 'ocean' })
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(await gymThemeService.themeOf(gymId)).toBe('default');
  });

  it('can be chosen with the add-on and fall back to the default when it ends', async () => {
    const subscription = await subscribe('9.00');
    const admin = adminOf(gymId);

    expect(await gymThemeService.update(admin, { themeId: 'ocean' })).toEqual({
      themeId: 'ocean',
      available: true,
    });
    expect(await gymThemeService.themeOf(gymId)).toBe('ocean');

    await prisma.gymSubscription.update({
      where: { id: subscription.id },
      data: { customDomainPrice: null },
    });
    expect(await gymThemeService.themeOf(gymId)).toBe('default');
    expect((await gymThemeService.get(admin)).available).toBe(false);
  });

  it('applies only to the gym that chose it', async () => {
    const other = await prisma.gym.create({ data: { name: 'Other' } });
    await subscribe('9.00');
    await gymThemeService.update(adminOf(gymId), { themeId: 'sunset' });

    expect(await gymThemeService.themeOf(other.id)).toBe('default');
    expect(await gymThemeService.themeOf(null)).toBe('default');
  });
});
