import { Router } from 'express';
import {
  ok,
  parseBody,
  parseQuery,
  withPlatform,
  withPublic,
  withTenant,
} from '@/http/withTenant';
import { brandingRateLimit } from '@/http/rateLimit';
import { gymService } from '@/services/gyms';
import {
  gymBrandingQuerySchema,
  gymFormSchema,
  gymStatusSchema,
} from '@gym/shared/validation/gyms';

export const gymsRouter = Router();

// Open to visitors (rate limited): the gym behind the address the sign-in page was opened on, or null.
gymsRouter.get(
  '/branding',
  brandingRateLimit,
  withPublic(async (ctx, req) => {
    const { host } = parseQuery(req, gymBrandingQuerySchema);
    return ok(await gymService.brandingForHost(ctx, host));
  })
);

gymsRouter.get(
  '/',
  withPlatform(async (ctx) => ok(await gymService.list(ctx)))
);

// The gym admin checks the DNS records of the gym's own domain.
gymsRouter.post(
  '/my-domain/verify',
  withTenant(['gym_admin'], async (ctx) =>
    ok(await gymService.verifyOwnDomain(ctx))
  )
);

gymsRouter.get(
  '/domain-settings',
  withPlatform(async () => ok(gymService.domainSettings()))
);

gymsRouter.post(
  '/',
  withPlatform(async (ctx, req) => {
    const input = parseBody(req, gymFormSchema);
    return ok(await gymService.create(ctx, input), 201);
  })
);

gymsRouter.patch(
  '/:id',
  withPlatform(async (ctx, req, params) => {
    const input = parseBody(req, gymFormSchema);
    return ok(await gymService.update(ctx, params.id, input));
  })
);

gymsRouter.patch(
  '/:id/status',
  withPlatform(async (ctx, req, params) => {
    const { isActive } = parseBody(req, gymStatusSchema);
    return ok(await gymService.setActive(ctx, params.id, isActive));
  })
);

gymsRouter.post(
  '/:id/verify-domain',
  withPlatform(async (ctx, _req, params) =>
    ok(await gymService.verifyCustomDomain(ctx, params.id))
  )
);
