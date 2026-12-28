import { Router } from 'express';
import { ok, parseBody, withTenant } from '@/http/withTenant';
import { openingHoursService } from '@/services/opening-hours';
import { openingHoursSchema } from '@gym/shared/validation/opening-hours';

export const openingHoursRouter = Router();

openingHoursRouter.get(
  '/',
  withTenant(['gym_admin', 'client'], async (ctx) =>
    ok(await openingHoursService.get(ctx))
  )
);

openingHoursRouter.put(
  '/:locationId',
  withTenant(['gym_admin'], async (ctx, req, params) =>
    ok(
      await openingHoursService.update(
        ctx,
        params.locationId,
        parseBody(req, openingHoursSchema)
      )
    )
  )
);
