-- Older gym-wide timetables could fit a different location than the first one.
-- Keep those rows configurable but do not publish them at a closed or incompatible site.
UPDATE "GymClass" AS class
SET "isActive" = false, "updatedAt" = CURRENT_TIMESTAMP
FROM "GymLocation" AS location
JOIN "Gym" AS gym ON gym."id" = location."gymId"
WHERE class."locationId" = location."id"
  AND class."isActive"
  AND (
    NOT location."isActive"
    OR EXISTS (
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
    )
  );
