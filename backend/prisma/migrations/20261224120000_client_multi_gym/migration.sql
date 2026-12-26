-- A login can be a member of several gyms: one Client row per (user, gym), ranked by the member.
-- DropIndex
DROP INDEX "Client_userId_key";

-- AlterTable
ALTER TABLE "Client" ADD COLUMN "priority" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Client_userId_gymId_key" ON "Client"("userId", "gymId");
