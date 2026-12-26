BEGIN;

ALTER TABLE "Gym"
  ALTER COLUMN "samePricesForGenders" SET DEFAULT true,
  ALTER COLUMN "sameLockersForGenders" SET DEFAULT true;

-- Leave established gender-specific price lists and locker rooms unchanged.
WITH shared_gyms AS (
  UPDATE "Gym" AS g
  SET "samePricesForGenders" = true
  WHERE NOT g."samePricesForGenders"
    AND NOT EXISTS (
      SELECT 1
      FROM "MembershipPlan" AS m
      JOIN "MembershipPlan" AS f
        ON f."gymId" = m."gymId" AND f."gender" <> m."gender"
      WHERE m."gymId" = g."id"
        AND m."type" IN ('monthly', 'three_months', 'six_months', 'yearly')
        AND f."type" IN ('monthly', 'three_months', 'six_months', 'yearly')
    )
  RETURNING g."id"
), active_prices AS (
  SELECT DISTINCT ON (p."gymId", p."type", p."weeklyVisits")
    p.*
  FROM "MembershipPlan" AS p
  JOIN shared_gyms AS g ON g."id" = p."gymId"
  WHERE p."isActive"
    AND p."type" IN ('monthly', 'three_months', 'six_months', 'yearly')
  ORDER BY p."gymId", p."type", p."weeklyVisits", p."createdAt", p."id"
)
INSERT INTO "MembershipPlan"
  ("id", "gymId", "name", "type", "durationDays", "visitCount",
   "gender", "weeklyVisits", "price", "isActive", "createdAt", "updatedAt")
SELECT p."id" || '_gender_copy', p."gymId", p."name", p."type",
  p."durationDays", p."visitCount",
  CASE WHEN p."gender" = 'male' THEN 'female'::"Gender" ELSE 'male'::"Gender" END,
  p."weeklyVisits", p."price", true, NOW(), NOW()
FROM active_prices AS p;

UPDATE "Gym" AS g
SET "sameLockersForGenders" = true
WHERE NOT g."sameLockersForGenders"
  AND NOT EXISTS (SELECT 1 FROM "Locker" AS l WHERE l."gymId" = g."id");

COMMIT;
