ALTER TABLE "Product" ADD COLUMN "locationId" TEXT;
ALTER TABLE "MemberCard" ADD COLUMN "locationId" TEXT;

UPDATE "Product" AS product
SET "locationId" = location."id"
FROM (
  SELECT DISTINCT ON ("gymId") "gymId", "id"
  FROM "GymLocation"
  ORDER BY "gymId", "isActive" DESC, "createdAt", "id"
) AS location
WHERE product."gymId" = location."gymId";

UPDATE "MemberCard" AS card
SET "locationId" = location."id"
FROM (
  SELECT DISTINCT ON ("gymId") "gymId", "id"
  FROM "GymLocation"
  ORDER BY "gymId", "isActive" DESC, "createdAt", "id"
) AS location
WHERE card."gymId" = location."gymId";

ALTER TABLE "Product" ALTER COLUMN "locationId" SET NOT NULL;
ALTER TABLE "MemberCard" ALTER COLUMN "locationId" SET NOT NULL;
CREATE INDEX "Product_gymId_locationId_idx" ON "Product"("gymId", "locationId");
CREATE INDEX "MemberCard_gymId_locationId_idx" ON "MemberCard"("gymId", "locationId");
ALTER TABLE "Product" ADD CONSTRAINT "Product_locationId_fkey"
  FOREIGN KEY ("locationId") REFERENCES "GymLocation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MemberCard" ADD CONSTRAINT "MemberCard_locationId_fkey"
  FOREIGN KEY ("locationId") REFERENCES "GymLocation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
