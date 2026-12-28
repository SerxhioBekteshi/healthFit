import { toNodeHandler } from 'better-auth/node';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { auth } from '@/auth/auth';
import { env } from '@/config/env';
import { errorHandler, notFoundHandler } from '@/http/errorHandler';
import { inviteRateLimit, loginRateLimit } from '@/http/rateLimit';
import { v1Router } from '@/routes/v1';
import { gymSubscriptionWebhookRouter } from '@/routes/v1/gym-subscriptions';
import { isTrustedWebOrigin } from '@/tenant/origins';

export const createApp = () => {
  const app = express();

  app.set('trust proxy', env.trustProxy);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, false);
          return;
        }
        isTrustedWebOrigin(origin).then(
          (trusted) => callback(null, trusted),
          (error: unknown) => callback(error as Error)
        );
      },
      credentials: true,
      exposedHeaders: ['set-auth-token'],
    })
  );

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Gym photos are public marketing images under unguessable names; cross-origin so the SPA can embed them.
  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      next();
    },
    express.static(env.uploadsDir, {
      index: false,
      dotfiles: 'ignore',
      maxAge: '7d',
      immutable: true,
    })
  );

  // Slow down password guessing before Better Auth sees the request.
  app.post('/api/auth/sign-in/*splat', loginRateLimit);
  app.post('/api/auth/email-otp/request-password-reset', inviteRateLimit);
  app.post('/api/auth/email-otp/reset-password', inviteRateLimit);

  // Better Auth parses its own body, so it must be mounted before express.json().
  app.all('/api/auth/*splat', toNodeHandler(auth));

  app.use('/api/v1/gym-subscriptions/webhook', express.raw({ type: 'application/json' }), gymSubscriptionWebhookRouter);
  app.use(express.json());
  app.use('/api/v1', v1Router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
