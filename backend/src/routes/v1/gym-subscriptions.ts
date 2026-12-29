import { Router } from 'express';
import { ok, parseBody, withBillingTenant, withPlatform } from '@/http/withTenant';
import { gymSubscriptionService } from '@/services/gym-subscriptions';
import { subscriptionCheckoutService } from '@/services/gym-subscriptions/checkout';
import { ValidationError } from '@/errors';
import { cardSummarySchema } from '@gym/shared/validation/payments';
import {
  createGymSubscriptionSchema,
  subscriptionPaymentSchema,
  subscriptionStatusSchema,
  updateGymSubscriptionSchema,
} from '@gym/shared/validation/gym-subscriptions';

export const gymSubscriptionsRouter = Router();

gymSubscriptionsRouter.get(
  '/mine',
  withBillingTenant(async (ctx) =>
    ok(await gymSubscriptionService.mine(ctx))
  )
);

gymSubscriptionsRouter.post(
  '/mine/checkout',
  withBillingTenant(async (ctx) =>
    ok(await subscriptionCheckoutService.start(ctx), 201)
  )
);

gymSubscriptionsRouter.post(
  '/mine/demo-renewal',
  withBillingTenant(async (ctx, req) => {
    await subscriptionCheckoutService.demoRenew(ctx, parseBody(req, cardSummarySchema));
    return ok(await gymSubscriptionService.mine(ctx), 201);
  })
);

export const gymSubscriptionWebhookRouter = Router();
gymSubscriptionWebhookRouter.post('/', async (req, res) => {
  const signature = req.header('stripe-signature');
  if (!signature || !Buffer.isBuffer(req.body)) {
    throw new ValidationError('Invalid payment webhook.');
  }
  await subscriptionCheckoutService.webhook(req.body, signature);
  res.json({ received: true });
});
gymSubscriptionsRouter.get(
  '/',
  withPlatform(async (ctx) => ok(await gymSubscriptionService.list(ctx)))
);

gymSubscriptionsRouter.post(
  '/',
  withPlatform(async (ctx, req) => {
    const input = parseBody(req, createGymSubscriptionSchema);
    return ok(await gymSubscriptionService.create(ctx, input), 201);
  })
);

gymSubscriptionsRouter.patch(
  '/:id',
  withPlatform(async (ctx, req, params) => {
    const input = parseBody(req, updateGymSubscriptionSchema);
    return ok(await gymSubscriptionService.update(ctx, params.id, input));
  })
);

gymSubscriptionsRouter.patch(
  '/:id/status',
  withPlatform(async (ctx, req, params) => {
    const { status } = parseBody(req, subscriptionStatusSchema);
    return ok(await gymSubscriptionService.setStatus(ctx, params.id, status));
  })
);

gymSubscriptionsRouter.post(
  '/suspend-overdue',
  withPlatform(async (ctx) =>
    ok(await gymSubscriptionService.suspendOverdue(ctx))
  )
);

gymSubscriptionsRouter.post(
  '/:id/payments',
  withPlatform(async (ctx, req, params) => {
    const input = parseBody(req, subscriptionPaymentSchema);
    return ok(
      await gymSubscriptionService.recordPayment(ctx, params.id, input),
      201
    );
  })
);
