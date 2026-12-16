import { Router } from 'express';
import { ok, parseBody, withTenant } from '@/http/withTenant';
import { gymThemeService } from '@/services/gym-themes';
import { gymThemeSchema } from '@gym/shared/validation/gym-themes';

export const gymThemesRouter = Router();

gymThemesRouter.get(
  '/',
  withTenant(['gym_admin'], async (ctx) => ok(await gymThemeService.get(ctx)))
);

gymThemesRouter.put(
  '/',
  withTenant(['gym_admin'], async (ctx, req) => {
    const input = parseBody(req, gymThemeSchema);
    return ok(await gymThemeService.update(ctx, input));
  })
);
