ALTER TABLE "GymClass" ADD COLUMN "locationId" TEXT;
ALTER TABLE "StaffMember" ADD COLUMN "locationId" TEXT;

-- Existing gym-wide classes keep their IDs and instructors at the first active location.
UPDATE "GymClass" AS class
SET "locationId" = location."id"
FROM (
  SELECT DISTINCT ON ("gymId") "gymId", "id"
  FROM "GymLocation"
  ORDER BY "gymId", "isActive" DESC, "createdAt", "id"
) AS location
WHERE class."gymId" = location."gymId";

UPDATE "StaffMember" AS staff
SET "locationId" = location."id"
FROM (
  SELECT DISTINCT ON ("gymId") "gymId", "id"
  FROM "GymLocation"
  ORDER BY "gymId", "isActive" DESC, "createdAt", "id"
) AS location
WHERE staff."gymId" = location."gymId";

-- Give other existing locations an independent copy of the timetable, without
-- assigning the same instructor to overlapping classes at different sites.
INSERT INTO "GymClass"
  ("id", "gymId", "locationId", "name", "description", "weekdays",
   "startTime", "endTime", "staffMemberId", "isActive", "createdAt", "updatedAt")
SELECT
  'class_loc_' || md5(class."id" || ':' || location."id"),
  class."gymId", location."id", class."name", class."description", class."weekdays",
  class."startTime", class."endTime", NULL,
  class."isActive" AND location."isActive" AND NOT EXISTS (
    SELECT 1
    FROM unnest(class."weekdays") AS weekday
    WHERE NOT EXISTS (
      SELECT 1
      FROM jsonb_array_elements(
        COALESCE(location."openingHours"->'days',
          (SELECT jsonb_agg(jsonb_build_object(
            'weekday', day, 'opensAt', gym."opensAt", 'closesAt', gym."closesAt"
          )) FROM generate_series(1, 7) AS day))
      ) AS hours
      WHERE (hours->>'weekday')::integer = weekday
        AND class."startTime" >= hours->>'opensAt'
        AND class."endTime" <= hours->>'closesAt'
    )
  ),
  class."createdAt", CURRENT_TIMESTAMP
FROM "GymClass" AS class
JOIN "GymLocation" AS location
  ON location."gymId" = class."gymId" AND location."id" <> class."locationId"
JOIN "Gym" AS gym ON gym."id" = class."gymId";

ALTER TABLE "GymClass" ALTER COLUMN "locationId" SET NOT NULL;
ALTER TABLE "StaffMember" ALTER COLUMN "locationId" SET NOT NULL;
CREATE INDEX "GymClass_gymId_locationId_idx" ON "GymClass"("gymId", "locationId");
CREATE INDEX "StaffMember_gymId_locationId_idx" ON "StaffMember"("gymId", "locationId");
ALTER TABLE "GymClass" ADD CONSTRAINT "GymClass_locationId_fkey"
  FOREIGN KEY ("locationId") REFERENCES "GymLocation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "StaffMember" ADD CONSTRAINT "StaffMember_locationId_fkey"
  FOREIGN KEY ("locationId") REFERENCES "GymLocation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
