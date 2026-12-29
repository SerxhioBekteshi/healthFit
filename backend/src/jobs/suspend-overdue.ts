import cron from 'node-cron';
import { env } from '@/config/env';
import { prisma } from '@/db/client';
import { gymSubscriptionService } from '@/services/gym-subscriptions';

// Check on startup and every six hours (UTC); the service's conditional update is idempotent.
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
  cron.schedule('5 */6 * * *', run, { timezone: 'Etc/UTC' });
};
