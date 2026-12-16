import type { PlatformPlan as PlanRow } from '@prisma/client';
import { env } from '@/config/env';
import { NotFoundError } from '@/errors';
import type { PlatformContext, PublicContext } from '@/tenant/context';
import type { PlatformPlan, PublicPlatformOffer } from '@gym/shared/types';
import type { PlatformPlanValues } from '@gym/shared/validation/platform-plans';

type PlanWithCount = PlanRow & { _count: { subscriptions: number } };

const withCount = { _count: { select: { subscriptions: true } } };

const toDto = (row: PlanWithCount): PlatformPlan => ({
  id: row.id,
  name: row.name,
  currency: row.currency,
  monthlyPrice: row.monthlyPrice.toNumber(),
  yearlyPrice: row.yearlyPrice.toNumber(),
  setupFee: row.setupFee.toNumber(),
  customDomainMonthlyPrice: row.customDomainMonthlyPrice.toNumber(),
  maxLocations: row.maxLocations,
  isActive: row.isActive,
  subscriptionCount: row._count.subscriptions,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const toData = (input: PlatformPlanValues) => ({
  name: input.name,
  currency: input.currency,
  monthlyPrice: input.monthlyPrice.toFixed(2),
  yearlyPrice: input.yearlyPrice.toFixed(2),
  setupFee: input.setupFee.toFixed(2),
  customDomainMonthlyPrice: input.customDomainMonthlyPrice.toFixed(2),
  maxLocations: input.maxLocations,
});

const requirePlan = async (ctx: PlatformContext, id: string) => {
  const row = await ctx.db.platformPlan.findUnique({ where: { id } });
  if (!row) {
    throw new NotFoundError('Plan not found.');
  }
  return row;
};

// The tiers the platform sells. Editing one never changes the terms of a subscription that copied it.
export const platformPlanService = {
  // Anonymous: the landing page and the sign-up form show what a gym would pay.
  async listPublic(ctx: PublicContext): Promise<PublicPlatformOffer> {
    const rows = await ctx.db.platformPlan.findMany({
      where: { isActive: true },
      orderBy: [{ currency: 'asc' }, { monthlyPrice: 'asc' }],
    });
    return {
      platformDomain: env.platformDomain,
      plans: rows.map((row) => ({
        id: row.id,
        name: row.name,
        currency: row.currency,
        monthlyPrice: row.monthlyPrice.toNumber(),
        yearlyPrice: row.yearlyPrice.toNumber(),
        setupFee: row.setupFee.toNumber(),
        customDomainMonthlyPrice: row.customDomainMonthlyPrice.toNumber(),
        maxLocations: row.maxLocations,
      })),
    };
  },

  async list(ctx: PlatformContext): Promise<PlatformPlan[]> {
    const rows = await ctx.db.platformPlan.findMany({
      include: withCount,
      orderBy: [
        { isActive: 'desc' },
        { currency: 'asc' },
        { monthlyPrice: 'asc' },
      ],
    });
    return rows.map(toDto);
  },

  async create(
    ctx: PlatformContext,
    input: PlatformPlanValues
  ): Promise<PlatformPlan> {
    const row = await ctx.db.platformPlan.create({
      data: toData(input),
      include: withCount,
    });
    return toDto(row);
  },

  async update(
    ctx: PlatformContext,
    id: string,
    input: PlatformPlanValues
  ): Promise<PlatformPlan> {
    await requirePlan(ctx, id);
    const row = await ctx.db.platformPlan.update({
      where: { id },
      data: toData(input),
      include: withCount,
    });
    return toDto(row);
  },

  // A paused tier can no longer be chosen for new gyms; gyms already on it are unaffected.
  async setActive(
    ctx: PlatformContext,
    id: string,
    isActive: boolean
  ): Promise<PlatformPlan> {
    await requirePlan(ctx, id);
    const row = await ctx.db.platformPlan.update({
      where: { id },
      data: { isActive },
      include: withCount,
    });
    return toDto(row);
  },
};
