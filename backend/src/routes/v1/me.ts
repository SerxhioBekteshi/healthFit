import { Router } from 'express';
import { gymThemeService } from '@/services/gym-themes';
import { gymLocaleOf, requireUser } from '@/tenant/context';

export const meRouter = Router();

meRouter.get('/', async (req, res) => {
  const user = await requireUser(req);
  const [locale, gymTheme] = await Promise.all([
    gymLocaleOf(user.gymId),
    gymThemeService.themeOf(user.gymId),
  ]);
  res.json({
    data: {
      id: user.id,
      email: user.email,
      fullName: user.name,
      role: user.role,
      gymId: user.gymId,
      gymCountry: locale?.country ?? null,
      gymCurrency: locale?.currency ?? null,
      gymActive: locale?.isActive ?? null,
      gymSuspendedForNonPayment: locale?.suspendedAt !== null && locale?.suspendedAt !== undefined,
      gymTheme,
    },
  });
});
