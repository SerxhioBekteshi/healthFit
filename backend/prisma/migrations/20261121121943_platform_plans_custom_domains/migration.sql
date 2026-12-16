-- CreateEnum
CREATE TYPE "CustomDomainStatus" AS ENUM ('none', 'pending', 'verified');

-- AlterTable
ALTER TABLE "Gym" ADD COLUMN     "customDomainStatus" "CustomDomainStatus" NOT NULL DEFAULT 'none',
ADD COLUMN     "customDomainToken" TEXT,
ADD COLUMN     "customDomainVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "suspendedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "GymSubscription" ADD COLUMN     "customDomainPrice" DECIMAL(10,2),
ADD COLUMN     "maxClients" INTEGER,
ADD COLUMN     "maxLocations" INTEGER,
ADD COLUMN     "planId" TEXT,
ADD COLUMN     "setupFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "setupFeePaidAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "GymSubscriptionPayment" ADD COLUMN     "setupFeeAmount" DECIMAL(10,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "PlatformPlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "currency" "Currency" NOT NULL,
    "monthlyPrice" DECIMAL(10,2) NOT NULL,
    "yearlyPrice" DECIMAL(10,2) NOT NULL,
    "setupFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "customDomainMonthlyPrice" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "maxClients" INTEGER,
    "maxLocations" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformPlan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GymSubscription_planId_idx" ON "GymSubscription"("planId");

-- AddForeignKey
ALTER TABLE "GymSubscription" ADD CONSTRAINT "GymSubscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "PlatformPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
