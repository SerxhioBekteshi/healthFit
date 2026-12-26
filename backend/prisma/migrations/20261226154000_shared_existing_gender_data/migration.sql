BEGIN;

WITH shared_gyms AS (
  UPDATE "Gym" AS g
  SET "samePricesForGenders" = true
  WHERE NOT g."samePricesForGenders"
    AND NOT EXISTS (
      SELECT 1 FROM "MembershipPlan" AS m
      JOIN "MembershipPlan" AS f
        ON f."gymId" = m."gymId"
        AND f."gender" <> m."gender"
        AND f."type" = m."type"
        AND f."weeklyVisits" = m."weeklyVisits"
      WHERE m."gymId" = g."id"
        AND m."type" IN ('monthly', 'three_months', 'six_months', 'yearly')
        AND (f."price" <> m."price"
          OR f."isActive" <> m."isActive"
          OR f."durationDays" <> m."durationDays")
    )
  RETURNING g."id"
), active_prices AS (
  SELECT DISTINCT ON (p."gymId", p."gender", p."type", p."weeklyVisits")
    p.*
  FROM "MembershipPlan" AS p
  JOIN shared_gyms AS g ON g."id" = p."gymId"
  WHERE p."isActive"
    AND p."type" IN ('monthly', 'three_months', 'six_months', 'yearly')
  ORDER BY p."gymId", p."gender", p."type", p."weeklyVisits", p."createdAt", p."id"
)
INSERT INTO "MembershipPlan"
  ("id", "gymId", "name", "type", "durationDays", "visitCount",
   "gender", "weeklyVisits", "price", "isActive", "createdAt", "updatedAt")
SELECT p."id" || '_gender_copy', p."gymId", p."name", p."type",
  p."durationDays", p."visitCount",
  CASE WHEN p."gender" = 'male' THEN 'female'::"Gender" ELSE 'male'::"Gender" END,
  p."weeklyVisits", p."price", true, NOW(), NOW()
FROM active_prices AS p
WHERE NOT EXISTS (
  SELECT 1 FROM "MembershipPlan" AS other
  WHERE other."gymId" = p."gymId"
    AND other."gender" <> p."gender"
    AND other."type" = p."type"
    AND other."weeklyVisits" = p."weeklyVisits"
);

WITH shared_gyms AS (
  UPDATE "Gym" AS g
  SET "sameLockersForGenders" = true
  WHERE NOT g."sameLockersForGenders"
    AND NOT EXISTS (
      SELECT 1 FROM "Locker" AS m
      JOIN "Locker" AS f ON f."gymId" = m."gymId" AND f."gender" <> m."gender"
      WHERE m."gymId" = g."id"
    )
  RETURNING g."id"
)
INSERT INTO "Locker"
  ("id", "gymId", "locationId", "gender", "number", "isActive", "createdAt")
SELECT l."id" || '_gender_copy', l."gymId", l."locationId",
  CASE WHEN l."gender" = 'male' THEN 'female'::"Gender" ELSE 'male'::"Gender" END,
  l."number", l."isActive", NOW()
FROM "Locker" AS l
JOIN shared_gyms AS g ON g."id" = l."gymId";

COMMIT;
