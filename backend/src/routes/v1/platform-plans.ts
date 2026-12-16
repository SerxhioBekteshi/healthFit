import { Router } from 'express';
import { brandingRateLimit } from '@/http/rateLimit';
import { ok, parseBody, withPlatform, withPublic } from '@/http/withTenant';
import { platformPlanService } from '@/services/platform-plans';
import {
  platformPlanSchema,
  platformPlanStatusSchema,
} from '@gym/shared/validation/platform-plans';

export const platformPlansRouter = Router();

// Open to visitors (rate limited): only active tiers and their prices, for the landing page and sign-up.
platformPlansRouter.get(
  '/public',
  brandingRateLimit,
  withPublic(async (ctx) => ok(await platformPlanService.listPublic(ctx)))
);

platformPlansRouter.get(
  '/',
  withPlatform(async (ctx) => ok(await platformPlanService.list(ctx)))
);

platformPlansRouter.post(
  '/',
  withPlatform(async (ctx, req) => {
    const input = parseBody(req, platformPlanSchema);
    return ok(await platformPlanService.create(ctx, input), 201);
  })
);

platformPlansRouter.patch(
  '/:id',
  withPlatform(async (ctx, req, params) => {
    const input = parseBody(req, platformPlanSchema);
    return ok(await platformPlanService.update(ctx, params.id, input));
  })
);

platformPlansRouter.patch(
  '/:id/status',
  withPlatform(async (ctx, req, params) => {
    const { isActive } = parseBody(req, platformPlanStatusSchema);
    return ok(await platformPlanService.setActive(ctx, params.id, isActive));
  })
);
