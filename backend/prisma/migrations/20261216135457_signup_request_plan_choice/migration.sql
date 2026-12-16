-- AlterTable
ALTER TABLE "SignupRequest" ADD COLUMN     "customDomain" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "cycle" "GymSubscriptionCycle" NOT NULL DEFAULT 'monthly',
ADD COLUMN     "planId" TEXT,
ADD COLUMN     "subdomain" TEXT NOT NULL DEFAULT '';

-- AddForeignKey
ALTER TABLE "SignupRequest" ADD CONSTRAINT "SignupRequest_planId_fkey" FOREIGN KEY ("planId") REFERENCES "PlatformPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
