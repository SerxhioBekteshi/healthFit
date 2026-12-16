import { ConflictError } from '@/errors';
import type { TenantDb } from '@/tenant/scopedDb';

// For the gym's own admin: the tenant-scoped db already limits every query to the gym. A null
// limit means unlimited, which is also what a gym without a subscription gets.
export const assertLocationCapacity = async (db: TenantDb): Promise<void> => {
  const subscription = await db.gymSubscription.findFirst({
    select: { maxLocations: true },
  });
  const limit = subscription?.maxLocations;
  if (limit == null) {
    return;
  }
  const active = await db.gymLocation.count({ where: { isActive: true } });
  if (active >= limit) {
    throw new ConflictError(
      'This gym has reached the location limit of its plan.'
    );
  }
};
