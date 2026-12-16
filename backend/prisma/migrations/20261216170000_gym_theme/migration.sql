-- Colour combination of a gym's app; only gyms with the own-domain add-on can change it.
ALTER TABLE "Gym" ADD COLUMN "themeId" TEXT NOT NULL DEFAULT 'default';
