import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import type { TenantContext } from '@/tenant/context';
import { createTenantDb } from '@/tenant/scopedDb';
import { membershipPlanService } from '@/services/membership-plans';
import { membershipService } from '@/services/memberships';
import { priceOfferService } from '@/services/price-offers';
import { ledger } from '@/services/ledger';
import { paymentChallengeService } from '@/services/payment-challenges';
import { ForbiddenError, NotFoundError, ValidationError } from '@/errors';
import {
  priceOfferFormSchema,
  type PriceOfferFormValues,
} from '@gym/shared/validation/price-offers';

const prisma = new PrismaClient();

const contextFor = (gymId: string): TenantContext => ({
  user: {
    id: `admin-${gymId}`,
    email: `admin-${gymId}@test.dev`,
    name: 'Admin',
    role: 'gym_admin',
    gymId,
  },
  role: 'gym_admin',
  gymId,
  clientId: null,
  db: createTenantDb(prisma, gymId),
});

// Wide ranges keep the tests clear of the gym-local midnight.
const isoDay = (offsetDays: number): string =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

let ctxA: TenantContext;
let ctxB: TenantContext;
let clientId: string;
let monthlyId: string;
let yearlyId: string;
let otherGymPlanId: string;

const offer = (
  overrides: Partial<PriceOfferFormValues> = {}
): PriceOfferFormValues => ({
  name: 'New Year',
  inclusions: [],
  inclusionIcons: [],
  paletteId: 'silver_gold',
  startDate: isoDay(-3),
  endDate: isoDay(3),
  items: [{ planId: monthlyId, price: 30 }],
  ...overrides,
});

const planInput = (name: string, price: number, durationDays: number) => ({
  name,
  type: durationDays > 100 ? ('yearly' as const) : ('monthly' as const),
  durationDays,
  visitCount: 0,
  gender: 'male' as const,
  weeklyVisits: 3,
  price,
});

const wipe = async (): Promise<void> => {
  await prisma.paymentChallenge.deleteMany();
  await prisma.balanceTransaction.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.priceOffer.deleteMany();
  await prisma.gymSubscription.deleteMany();
  await prisma.membershipPlan.deleteMany();
  await prisma.client.deleteMany();
  await prisma.gym.deleteMany();
};

beforeEach(async () => {
  expect(process.env.DATABASE_URL).toContain('gym_app_test');
  await wipe();
  const gymA = await prisma.gym.create({ data: { name: 'Gym A' } });
  const gymB = await prisma.gym.create({ data: { name: 'Gym B' } });
  ctxA = contextFor(gymA.id);
  ctxB = contextFor(gymB.id);
  clientId = (
    await prisma.client.create({
      data: { gymId: gymA.id, fullName: 'A', email: 'a@test.dev' },
    })
  ).id;
  monthlyId = (
    await membershipPlanService.create(ctxA, planInput('Monthly', 40, 30))
  ).id;
  yearlyId = (
    await membershipPlanService.create(ctxA, planInput('Yearly', 400, 365))
  ).id;
  otherGymPlanId = (
    await membershipPlanService.create(ctxB, planInput('Monthly', 40, 30))
  ).id;
});

afterAll(async () => {
  await wipe();
  await prisma.$disconnect();
});

const priceOf = async (planId: string) =>
  (await membershipPlanService.list(ctxA)).find((plan) => plan.id === planId);

describe('priceOfferService', () => {
  it('only lets gyms with the custom domain add-on use other palettes, and hides them when it ends', async () => {
    const decorated = offer({ paletteId: 'emerald_champagne' });
    await expect(
      priceOfferService.create(ctxA, decorated)
    ).rejects.toBeInstanceOf(ForbiddenError);
    await expect(
      priceOfferService.create(ctxA, offer({ paletteId: 'gold' }))
    ).rejects.toBeInstanceOf(ForbiddenError);
    const subscription = await prisma.gymSubscription.create({
      data: {
        gymId: ctxA.gymId,
        planName: 'Pro',
        cycle: 'monthly',
        price: '100.00',
        customDomainPrice: '9.00',
        status: 'active',
        startDate: new Date(),
        currentPeriodEnd: new Date(),
        nextPaymentDue: new Date(),
      },
    });
    const created = await priceOfferService.create(ctxA, decorated);
    const solid = await priceOfferService.create(
      ctxA,
      offer({ paletteId: 'gold' })
    );
    expect(solid.paletteId).toBe('gold');
    expect(
      (await priceOf(monthlyId))?.offers.find((item) => item.id === created.id)
        ?.paletteId
    ).toBe(decorated.paletteId);
    await prisma.gymSubscription.update({
      where: { id: subscription.id },
      data: { customDomainPrice: null },
    });
    expect(
      (await priceOf(monthlyId))?.offers.find((item) => item.id === created.id)
        ?.paletteId
    ).toBe('silver_gold');
    await expect(
      priceOfferService.update(ctxA, created.id, decorated)
    ).rejects.toBeInstanceOf(ForbiddenError);
    await priceOfferService.update(ctxA, created.id, offer());
    await prisma.gymSubscription.update({
      where: { id: subscription.id },
      data: { customDomainPrice: '9.00' },
    });
    expect(
      (await priceOf(monthlyId))?.offers.find((item) => item.id === created.id)
        ?.paletteId
    ).toBe(decorated.paletteId);
  });

  it('trims inclusions and rejects empty or excessive perks', () => {
    const valid = (inclusions: string[]) =>
      priceOfferFormSchema.safeParse(offer({ inclusions })).success;
    expect(
      priceOfferFormSchema.parse(offer({ inclusions: [' Unlimited drinks '] }))
        .inclusions
    ).toEqual(['Unlimited drinks']);
    expect(valid(['  '])).toBe(false);
    expect(valid(Array(13).fill('Drink'))).toBe(false);
    expect(
      priceOfferFormSchema.safeParse(
        offer({ inclusions: ['Drink', 'Locker'], inclusionIcons: ['drink'] })
      ).success
    ).toBe(false);
    expect(
      priceOfferFormSchema.safeParse(
        offer({ inclusions: ['Drink'], inclusionIcons: ['unknown' as 'drink'] })
      ).success
    ).toBe(false);
  });

  it('keeps each selected icon aligned with its perk and defaults legacy offers', async () => {
    const created = await priceOfferService.create(
      ctxA,
      offer({
        inclusions: ['Unlimited drinks', 'Locker access'],
        inclusionIcons: ['drink', 'key'],
      })
    );
    expect(created.inclusionIcons).toEqual(['drink', 'key']);
    expect((await priceOf(monthlyId))?.offers[0]?.inclusionIcons).toEqual([
      'drink',
      'key',
    ]);
    const changed = await priceOfferService.update(
      ctxA,
      created.id,
      offer({ inclusions: ['Locker access'], inclusionIcons: ['key'] })
    );
    expect(changed.inclusionIcons).toEqual(['key']);
    const legacy = await priceOfferService.create(
      ctxA,
      offer({ inclusions: ['Included perk'] })
    );
    await prisma.priceOffer.update({
      where: { id: legacy.id },
      data: { inclusionIcons: [] },
    });
    expect(
      (await priceOfferService.get(ctxA, legacy.id)).inclusionIcons
    ).toEqual(['badge']);
    expect(
      (await priceOf(monthlyId))?.offers.find((item) => item.id === legacy.id)
        ?.inclusionIcons
    ).toEqual(['badge']);
  });

  it("accepts premium prices but rejects nonpositive prices and another gym's plans", async () => {
    const premium = await priceOfferService.create(
      ctxA,
      offer({ items: [{ planId: monthlyId, price: 50 }] })
    );
    expect(premium.items[0].price).toBe(50);
    await expect(
      priceOfferService.create(
        ctxA,
        offer({ items: [{ planId: monthlyId, price: 0 }] })
      )
    ).rejects.toBeInstanceOf(ValidationError);
    await expect(
      priceOfferService.create(
        ctxA,
        offer({ items: [{ planId: otherGymPlanId, price: 10 }] })
      )
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(await priceOfferService.list(ctxA)).toHaveLength(1);
  });

  it('derives the status from the dates and the pause switch', async () => {
    const running = await priceOfferService.create(ctxA, offer());
    const later = await priceOfferService.create(
      ctxA,
      offer({ name: 'Later', startDate: isoDay(10), endDate: isoDay(20) })
    );
    const over = await priceOfferService.create(
      ctxA,
      offer({ name: 'Over', startDate: isoDay(-20), endDate: isoDay(-10) })
    );
    expect(running.status).toBe('active');
    expect(later.status).toBe('scheduled');
    expect(over.status).toBe('ended');
    expect(running.items[0]).toMatchObject({ regularPrice: 40, price: 30 });

    const paused = await priceOfferService.setActive(ctxA, running.id, false);
    expect(paused.status).toBe('paused');
  });

  it('shows every currently valid package without replacing the standard plan', async () => {
    const premium = await priceOfferService.create(
      ctxA,
      offer({
        inclusions: ['Locker access'],
        items: [{ planId: monthlyId, price: 50 }],
      })
    );
    const discount = await priceOfferService.create(
      ctxA,
      offer({
        name: 'Flash',
        inclusions: ['Unlimited drinks'],
        items: [{ planId: monthlyId, price: 25 }],
      })
    );
    await priceOfferService.create(
      ctxA,
      offer({ name: 'Later', startDate: isoDay(10), endDate: isoDay(20) })
    );
    const plan = await priceOf(monthlyId);
    expect(plan?.price).toBe(40);
    expect(plan?.offers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: premium.id,
          price: 50,
          inclusions: ['Locker access'],
        }),
        expect.objectContaining({
          id: discount.id,
          price: 25,
          inclusions: ['Unlimited drinks'],
        }),
      ])
    );
    expect(plan?.offers).toHaveLength(2);
    expect((await priceOf(yearlyId))?.offers).toEqual([]);
    const clientCtx: TenantContext = {
      ...ctxA,
      role: 'client',
      clientId,
      user: { ...ctxA.user, role: 'client' },
    };
    const clientPlan = (await membershipPlanService.list(clientCtx)).find(
      (item) => item.id === monthlyId
    );
    expect(clientPlan?.offers.map((item) => item.id)).toEqual(
      expect.arrayContaining([premium.id, discount.id])
    );
  });

  it('charges only an explicitly selected package, then snapshots its perks', async () => {
    const premiumPlan = await membershipPlanService.create(ctxA, {
      ...planInput('6x weekly', 450, 30),
      weeklyVisits: 6,
    });
    const created = await priceOfferService.create(
      ctxA,
      offer({
        name: 'Premium Gold',
        inclusions: ['Unlimited drinks'],
        items: [{ planId: premiumPlan.id, price: 500 }],
      })
    );
    const bought = await membershipService.create(ctxA, {
      clientId,
      planId: premiumPlan.id,
      startDate: isoDay(0),
      paymentMethod: 'cash',
    });
    expect(bought.price).toBe(450);

    await prisma.balanceTransaction.create({
      data: {
        gymId: ctxA.gymId,
        clientId,
        type: 'deposit',
        amount: '1000.00',
        paymentMethod: 'cash',
        providerStatus: 'paid',
      },
    });
    await membershipService.create(ctxA, {
      clientId,
      planId: premiumPlan.id,
      offerId: created.id,
      startDate: isoDay(0),
      paymentMethod: 'balance',
    });
    expect((await ledger.balance(ctxA.db, clientId)).toNumber()).toBe(500);
    const purchased = (await membershipService.list(ctxA)).find(
      (item) => item.offerName
    );
    expect(purchased).toMatchObject({
      price: 500,
      offerName: 'Premium Gold',
      offerInclusions: ['Unlimited drinks'],
    });

    await priceOfferService.setActive(ctxA, created.id, false);
    await expect(
      membershipService.create(ctxA, {
        clientId,
        planId: premiumPlan.id,
        offerId: created.id,
        startDate: isoDay(0),
        paymentMethod: 'cash',
      })
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(
      (await membershipService.list(ctxA)).find(
        (item) => item.id === purchased?.id
      )?.offerInclusions
    ).toEqual(['Unlimited drinks']);
  });

  it('rejects wrong-plan, wrong-gym, future and expired packages at purchase', async () => {
    const current = await priceOfferService.create(ctxA, offer());
    const future = await priceOfferService.create(
      ctxA,
      offer({ startDate: isoDay(10), endDate: isoDay(20) })
    );
    const expired = await priceOfferService.create(
      ctxA,
      offer({ startDate: isoDay(-20), endDate: isoDay(-10) })
    );
    const otherGym = await priceOfferService.create(
      ctxB,
      offer({ items: [{ planId: otherGymPlanId, price: 10 }] })
    );
    for (const [planId, offerId] of [
      [yearlyId, current.id],
      [monthlyId, future.id],
      [monthlyId, expired.id],
      [monthlyId, otherGym.id],
      [monthlyId, 'missing'],
    ]) {
      await expect(
        membershipService.create(ctxA, {
          clientId,
          planId,
          offerId,
          startDate: isoDay(0),
          paymentMethod: 'cash',
        })
      ).rejects.toBeInstanceOf(NotFoundError);
    }
    expect(await membershipService.list(ctxA)).toEqual([]);
  });

  it('verifies card purchases at the quoted package price, not a later changed price', async () => {
    const premium = await priceOfferService.create(
      ctxA,
      offer({
        name: 'Premium Gold',
        inclusions: ['Unlimited drinks'],
        items: [{ planId: monthlyId, price: 50 }],
      })
    );
    const clientCtx: TenantContext = {
      ...ctxA,
      role: 'client',
      clientId,
      user: { ...ctxA.user, role: 'client', id: 'member' },
    };
    const input = {
      kind: 'membership' as const,
      subscription: {
        planId: monthlyId,
        offerId: premium.id,
        paymentMethod: 'card' as const,
        card: { brand: 'visa' as const, last4: '4242' },
      },
    };
    const first = await paymentChallengeService.start(clientCtx, input);
    const result = await paymentChallengeService.verify(
      clientCtx,
      first.challengeId,
      first.demoCode ?? ''
    );
    expect(result.kind).toBe('membership');
    if (result.kind === 'membership') {
      expect(result.membership).toMatchObject({
        price: 50,
        offerName: 'Premium Gold',
        offerInclusions: ['Unlimited drinks'],
      });
    }
    const second = await paymentChallengeService.start(clientCtx, input);
    await priceOfferService.update(
      ctxA,
      premium.id,
      offer({
        items: [{ planId: monthlyId, price: 60 }],
      })
    );
    await expect(
      paymentChallengeService.verify(
        clientCtx,
        second.challengeId,
        second.demoCode ?? ''
      )
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await membershipService.list(clientCtx)).toHaveLength(1);
  });

  it('replaces the plans when edited, keeps bought prices when deleted and isolates gyms', async () => {
    const created = await priceOfferService.create(
      ctxA,
      offer({ inclusions: ['Unlimited drinks'] })
    );
    const bought = await membershipService.create(ctxA, {
      clientId,
      planId: monthlyId,
      offerId: created.id,
      startDate: isoDay(0),
      paymentMethod: 'cash',
    });

    expect(created.inclusions).toEqual(['Unlimited drinks']);
    const edited = await priceOfferService.update(
      ctxA,
      created.id,
      offer({
        inclusions: ['Locker access'],
        items: [{ planId: yearlyId, price: 350 }],
      })
    );
    expect(edited.inclusions).toEqual(['Locker access']);
    expect((await priceOfferService.list(ctxA))[0]?.inclusions).toEqual([
      'Locker access',
    ]);
    expect(edited.items.map((item) => item.planId)).toEqual([yearlyId]);
    expect((await priceOf(monthlyId))?.offers).toEqual([]);
    expect((await priceOf(yearlyId))?.offers[0]?.price).toBe(350);

    expect(await priceOfferService.list(ctxB)).toEqual([]);
    await expect(
      priceOfferService.setActive(ctxB, created.id, false)
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      priceOfferService.remove(ctxB, created.id)
    ).rejects.toBeInstanceOf(NotFoundError);

    await priceOfferService.remove(ctxA, created.id);
    expect(await priceOfferService.list(ctxA)).toEqual([]);
    const history = await membershipService.list(ctxA);
    expect(history.find((item) => item.id === bought.id)?.price).toBe(30);
  });
});
