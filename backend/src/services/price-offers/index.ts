import { Prisma } from '@prisma/client';
import type {
  MembershipPlan as PlanRow,
  PriceOffer as OfferRow,
  PriceOfferItem as ItemRow,
} from '@prisma/client';
import { ForbiddenError, NotFoundError, ValidationError } from '@/errors';
import { gymThemeService } from '@/services/gym-themes';
import type { TenantContext } from '@/tenant/context';
import { formatDateOnly, localParts, parseDateOnly } from '@/utils/dates';
import type {
  PlanOffer,
  OfferPerkIcon,
  PriceOffer,
  PriceOfferPaletteId,
  PriceOfferStatus,
} from '@gym/shared/types';
import type { PriceOfferFormValues } from '@gym/shared/validation/price-offers';
import {
  OFFER_PALETTE_IDS,
  OFFER_PERK_ICON_IDS,
} from '@gym/shared/validation/price-offers';

type OfferWithItems = OfferRow & { items: (ItemRow & { plan: PlanRow })[] };

const withItems = { items: { include: { plan: true } } };

const gymToday = async (ctx: TenantContext): Promise<string> => {
  const gym = await ctx.db.gym.findFirst({ select: { timezone: true } });
  return localParts(new Date(), gym?.timezone ?? 'UTC').date;
};

const statusOf = (row: OfferRow, today: string): PriceOfferStatus => {
  if (formatDateOnly(row.endDate) < today) return 'ended';
  if (!row.isActive) return 'paused';
  return formatDateOnly(row.startDate) > today ? 'scheduled' : 'active';
};

const effectivePalette = (
  paletteId: string,
  available: boolean
): PriceOfferPaletteId =>
  available && (OFFER_PALETTE_IDS as readonly string[]).includes(paletteId)
    ? (paletteId as PriceOfferPaletteId)
    : 'silver_gold';

const inclusionIcons = (
  icons: string[],
  inclusions: string[]
): OfferPerkIcon[] => {
  if (icons.length === 0) return inclusions.map(() => 'badge');
  if (icons.length !== inclusions.length) {
    throw new ValidationError('Stored offer icons are invalid.');
  }
  return icons.map((icon) => {
    const recognized = OFFER_PERK_ICON_IDS.find((id) => id === icon);
    if (!recognized)
      throw new ValidationError('Stored offer icons are invalid.');
    return recognized;
  });
};

const inputIcons = (input: PriceOfferFormValues): OfferPerkIcon[] =>
  inclusionIcons(input.inclusionIcons, input.inclusions);

const assertPaletteAvailable = async (
  ctx: TenantContext,
  paletteId: PriceOfferPaletteId
): Promise<boolean> => {
  const available = (await gymThemeService.get(ctx)).available;
  if (paletteId !== 'silver_gold' && !available) {
    throw new ForbiddenError(
      'Offer palettes require the custom domain add-on.'
    );
  }
  return available;
};

const toDto = (
  row: OfferWithItems,
  today: string,
  available: boolean
): PriceOffer => ({
  id: row.id,
  gymId: row.gymId,
  name: row.name,
  inclusions: row.inclusions,
  inclusionIcons: inclusionIcons(row.inclusionIcons, row.inclusions),
  paletteId: effectivePalette(row.paletteId, available),
  startDate: formatDateOnly(row.startDate),
  endDate: formatDateOnly(row.endDate),
  isActive: row.isActive,
  status: statusOf(row, today),
  items: row.items.map((item) => ({
    planId: item.planId,
    planName: item.plan.name,
    regularPrice: item.plan.price.toNumber(),
    price: item.price.toNumber(),
  })),
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const assertPlans = (
  plans: Map<string, PlanRow>,
  items: PriceOfferFormValues['items']
): void => {
  for (const item of items) {
    const plan = plans.get(item.planId);
    if (!plan) {
      throw new NotFoundError('Membership plan not found.');
    }
    if (item.price <= 0) {
      throw new ValidationError('Offer price must be greater than 0.');
    }
  }
};

const requirePlans = async (
  ctx: TenantContext,
  items: PriceOfferFormValues['items']
): Promise<Map<string, PlanRow>> => {
  const rows = await ctx.db.membershipPlan.findMany({
    where: { id: { in: items.map((item) => item.planId) } },
  });
  return new Map(rows.map((row) => [row.id, row]));
};

const itemRows = (
  ctx: TenantContext,
  offerId: string,
  items: PriceOfferFormValues['items']
) =>
  items.map((item) => ({
    gymId: ctx.gymId,
    offerId,
    planId: item.planId,
    price: item.price.toFixed(2),
  }));

export const priceOfferService = {
  async list(ctx: TenantContext): Promise<PriceOffer[]> {
    const [rows, today, theme] = await Promise.all([
      ctx.db.priceOffer.findMany({
        include: withItems,
        orderBy: [{ startDate: 'desc' }, { createdAt: 'desc' }],
      }),
      gymToday(ctx),
      gymThemeService.get(ctx),
    ]);
    return rows.map((row) => toDto(row, today, theme.available));
  },

  async create(
    ctx: TenantContext,
    input: PriceOfferFormValues
  ): Promise<PriceOffer> {
    await assertPaletteAvailable(ctx, input.paletteId);
    assertPlans(await requirePlans(ctx, input.items), input.items);
    const id = await ctx.db.$transaction(async (tx) => {
      const offer = await tx.priceOffer.create({
        data: {
          gymId: ctx.gymId,
          name: input.name,
          inclusions: input.inclusions,
          inclusionIcons: inputIcons(input),
          paletteId: input.paletteId,
          startDate: parseDateOnly(input.startDate),
          endDate: parseDateOnly(input.endDate),
        },
      });
      await tx.priceOfferItem.createMany({
        data: itemRows(ctx, offer.id, input.items),
      });
      return offer.id;
    });
    return priceOfferService.get(ctx, id);
  },

  async update(
    ctx: TenantContext,
    id: string,
    input: PriceOfferFormValues
  ): Promise<PriceOffer> {
    const paletteAvailable = await assertPaletteAvailable(ctx, input.paletteId);
    assertPlans(await requirePlans(ctx, input.items), input.items);
    await ctx.db.$transaction(async (tx) => {
      const result = await tx.priceOffer.updateMany({
        where: { id },
        data: {
          name: input.name,
          inclusions: input.inclusions,
          inclusionIcons: inputIcons(input),
          ...(paletteAvailable ? { paletteId: input.paletteId } : {}),
          startDate: parseDateOnly(input.startDate),
          endDate: parseDateOnly(input.endDate),
        },
      });
      if (result.count === 0) {
        throw new NotFoundError('Offer not found.');
      }
      await tx.priceOfferItem.deleteMany({ where: { offerId: id } });
      await tx.priceOfferItem.createMany({
        data: itemRows(ctx, id, input.items),
      });
    });
    return priceOfferService.get(ctx, id);
  },

  async setActive(
    ctx: TenantContext,
    id: string,
    isActive: boolean
  ): Promise<PriceOffer> {
    const result = await ctx.db.priceOffer.updateMany({
      where: { id },
      data: { isActive },
    });
    if (result.count === 0) {
      throw new NotFoundError('Offer not found.');
    }
    return priceOfferService.get(ctx, id);
  },

  // Memberships already bought keep the price they paid, so deleting an offer is safe.
  async remove(ctx: TenantContext, id: string): Promise<void> {
    const result = await ctx.db.priceOffer.deleteMany({ where: { id } });
    if (result.count === 0) {
      throw new NotFoundError('Offer not found.');
    }
  },

  async get(ctx: TenantContext, id: string): Promise<PriceOffer> {
    const row = await ctx.db.priceOffer.findFirst({
      where: { id },
      include: withItems,
    });
    if (!row) {
      throw new NotFoundError('Offer not found.');
    }
    const [today, theme] = await Promise.all([
      gymToday(ctx),
      gymThemeService.get(ctx),
    ]);
    return toDto(row, today, theme.available);
  },

  async currentItems(ctx: TenantContext) {
    const day = parseDateOnly(await gymToday(ctx));
    return ctx.db.priceOfferItem.findMany({
      where: {
        plan: { isActive: true },
        offer: {
          isActive: true,
          startDate: { lte: day },
          endDate: { gte: day },
        },
      },
      include: { offer: true },
    });
  },

  async offersByPlan(ctx: TenantContext): Promise<Map<string, PlanOffer[]>> {
    const [items, theme] = await Promise.all([
      priceOfferService.currentItems(ctx),
      gymThemeService.get(ctx),
    ]);
    const byPlan = new Map<string, PlanOffer[]>();
    for (const item of items) {
      const offer = item.offer;
      const group = byPlan.get(item.planId) ?? [];
      group.push({
        id: offer.id,
        name: offer.name,
        inclusions: offer.inclusions,
        inclusionIcons: inclusionIcons(offer.inclusionIcons, offer.inclusions),
        paletteId: effectivePalette(offer.paletteId, theme.available),
        price: item.price.toNumber(),
        startDate: formatDateOnly(offer.startDate),
        endDate: formatDateOnly(offer.endDate),
      });
      byPlan.set(item.planId, group);
    }
    for (const offers of byPlan.values()) {
      offers.sort((a, b) => a.endDate.localeCompare(b.endDate));
    }
    return byPlan;
  },

  // Only an explicitly chosen, still-valid package changes the plan's price.
  async resolveForPurchase(
    ctx: TenantContext,
    plan: PlanRow,
    offerId?: string
  ): Promise<{
    price: Prisma.Decimal;
    offer: Pick<OfferRow, 'name' | 'inclusions'> | null;
  }> {
    if (!offerId) return { price: plan.price, offer: null };
    const day = parseDateOnly(await gymToday(ctx));
    const item = await ctx.db.priceOfferItem.findFirst({
      where: {
        offerId,
        planId: plan.id,
        offer: {
          isActive: true,
          startDate: { lte: day },
          endDate: { gte: day },
        },
      },
      include: { offer: true },
    });
    if (!item) {
      throw new NotFoundError(
        'Offer not found or no longer available for this plan.'
      );
    }
    return {
      price: item.price,
      offer: { name: item.offer.name, inclusions: item.offer.inclusions },
    };
  },
};
