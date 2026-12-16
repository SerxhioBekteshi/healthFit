import type { Gym as GymRow } from '@prisma/client';
import { prisma } from '@/db/client';
import { ForbiddenError } from '@/errors';
import type { TenantContext } from '@/tenant/context';
import type { GymThemeId, GymThemeSettings } from '@gym/shared/types';
import {
  GYM_THEME_IDS,
  type GymThemeValues,
} from '@gym/shared/validation/gym-themes';

const isThemeId = (value: string): value is GymThemeId =>
  (GYM_THEME_IDS as readonly string[]).includes(value);

// The colours that really apply: a gym without the own-domain add-on always has the default look,
// even if it chose another one while it had the add-on.
export const effectiveTheme = (
  gym: Pick<GymRow, 'themeId'>,
  hasAddon: boolean
): GymThemeId => (hasAddon && isThemeId(gym.themeId) ? gym.themeId : 'default');

const settingsOf = async (ctx: TenantContext): Promise<GymThemeSettings> => {
  const [gym, subscription] = await Promise.all([
    ctx.db.gym.findFirstOrThrow({ select: { themeId: true } }),
    ctx.db.gymSubscription.findFirst({ select: { customDomainPrice: true } }),
  ]);
  const available = subscription?.customDomainPrice != null;
  return { themeId: effectiveTheme(gym, available), available };
};

export const gymThemeService = {
  get: settingsOf,

  // For `/me`: the colours a member or admin of the gym sees, from the unscoped db.
  async themeOf(gymId: string | null): Promise<GymThemeId> {
    if (!gymId) {
      return 'default';
    }
    const gym = await prisma.gym.findUnique({
      where: { id: gymId },
      select: {
        themeId: true,
        subscriptions: { select: { customDomainPrice: true }, take: 1 },
      },
    });
    if (!gym) {
      return 'default';
    }
    return effectiveTheme(gym, gym.subscriptions[0]?.customDomainPrice != null);
  },

  // Own-domain gyms only: it is part of what the add-on pays for.
  async update(
    ctx: TenantContext,
    input: GymThemeValues
  ): Promise<GymThemeSettings> {
    const current = await settingsOf(ctx);
    if (!current.available) {
      throw new ForbiddenError(
        'Colours can be changed once your plan includes your own domain.'
      );
    }
    await ctx.db.gym.updateMany({
      where: { id: ctx.gymId },
      data: { themeId: input.themeId },
    });
    return settingsOf(ctx);
  },
};
