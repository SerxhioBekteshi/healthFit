ALTER TABLE "Membership" ADD COLUMN "offerName" TEXT;
ALTER TABLE "Membership" ADD COLUMN "offerInclusions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
