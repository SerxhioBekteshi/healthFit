ALTER TABLE "GymLocation" ADD COLUMN "openingHours" JSONB;

INSERT INTO "GymLocation" ("id", "gymId", "name", "address", "phone", "openingHours", "updatedAt")
SELECT 'loc_' || gym."id", gym."id", 'Main',
       COALESCE(NULLIF(gym."address", ''), gym."location"),
       gym."contactPhone", gym."openingHours", CURRENT_TIMESTAMP
FROM "Gym" AS gym
WHERE gym."openingHours" IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM "GymLocation" AS location WHERE location."gymId" = gym."id"
  );

UPDATE "GymLocation" AS location
SET "openingHours" = gym."openingHours"
FROM "Gym" AS gym
WHERE location."gymId" = gym."id"
  AND gym."openingHours" IS NOT NULL;

ALTER TABLE "Gym" DROP COLUMN "openingHours";
