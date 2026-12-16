-- Plans limit locations only; the member limit is removed.
ALTER TABLE "GymSubscription" DROP COLUMN "maxClients";
ALTER TABLE "PlatformPlan" DROP COLUMN "maxClients";
