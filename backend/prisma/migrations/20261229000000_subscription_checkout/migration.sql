CREATE TABLE "GymSubscriptionCheckout" (
    "id" TEXT NOT NULL,
    "gymId" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" "Currency" NOT NULL,
    "sessionId" TEXT,
    "attempt" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GymSubscriptionCheckout_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GymSubscriptionCheckout_sessionId_key" ON "GymSubscriptionCheckout"("sessionId");
CREATE UNIQUE INDEX "GymSubscriptionCheckout_subscriptionId_periodEnd_key" ON "GymSubscriptionCheckout"("subscriptionId", "periodEnd");
CREATE INDEX "GymSubscriptionCheckout_gymId_idx" ON "GymSubscriptionCheckout"("gymId");
ALTER TABLE "GymSubscriptionCheckout" ADD CONSTRAINT "GymSubscriptionCheckout_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GymSubscriptionCheckout" ADD CONSTRAINT "GymSubscriptionCheckout_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "GymSubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
