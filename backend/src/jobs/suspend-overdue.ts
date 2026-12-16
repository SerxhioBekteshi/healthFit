import { env } from '@/config/env';
import { prisma } from '@/db/client';
import { gymSubscriptionService } from '@/services/gym-subscriptions';

const SIX_HOURS = 6 * 60 * 60 * 1000;

// Closes gyms whose subscription is unpaid past the grace period. Idempotent, so several API
// instances running it at once do no harm.
export const startSuspendOverdueJob = (): void => {
  if (!env.autoSuspendUnpaid) {
    return;
  }
  const run = (): void => {
    gymSubscriptionService.suspendOverdue({ db: prisma }).then(
      ({ suspended }) => {
        if (suspended > 0) {
          console.log(
            `Closed ${suspended} gym(s) with an unpaid subscription.`
          );
        }
      },
      (error: unknown) => console.error('Suspending unpaid gyms failed.', error)
    );
  };
  run();
  setInterval(run, SIX_HOURS).unref();
};
