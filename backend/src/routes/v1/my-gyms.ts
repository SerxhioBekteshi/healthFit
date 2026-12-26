import { Router } from 'express';
import { ok, parseBody, parseQuery, withMember } from '@/http/withTenant';
import { myGymService } from '@/services/my-gyms';
import {
  exploreGymsQuerySchema,
  myGymRankSchema,
  myGymSwitchSchema,
} from '@gym/shared/validation/my-gyms';

// The signed-in member's own gyms: list, rank (primary, secondary, ...) and switch the current one.
export const myGymsRouter = Router();

myGymsRouter.get(
  '/',
  withMember(async (ctx) => ok(await myGymService.list(ctx)))
);

myGymsRouter.get(
  '/explore',
  withMember(async (ctx, req) =>
    ok(await myGymService.explore(ctx, parseQuery(req, exploreGymsQuerySchema)))
  )
);

myGymsRouter.post(
  '/join',
  withMember(async (ctx, req) =>
    ok(await myGymService.join(ctx, parseBody(req, myGymSwitchSchema)), 201)
  )
);

myGymsRouter.put(
  '/rank',
  withMember(async (ctx, req) =>
    ok(await myGymService.setRank(ctx, parseBody(req, myGymRankSchema)))
  )
);

myGymsRouter.put(
  '/current',
  withMember(async (ctx, req) =>
    ok(await myGymService.switchTo(ctx, parseBody(req, myGymSwitchSchema)))
  )
);
