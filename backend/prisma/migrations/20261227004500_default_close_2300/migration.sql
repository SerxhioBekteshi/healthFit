ALTER TABLE "Gym" ALTER COLUMN "closesAt" SET DEFAULT '23:00';

UPDATE "Gym"
SET "closesAt" = '23:00',
    "businessHours" = CASE
      WHEN "businessHours" = 'Mon-Sun 06:00-22:00'
        THEN 'Mon-Sun 06:00-23:00'
      ELSE "businessHours"
    END
WHERE "openingHours" IS NULL
  AND "opensAt" = '06:00'
  AND "closesAt" = '22:00';
