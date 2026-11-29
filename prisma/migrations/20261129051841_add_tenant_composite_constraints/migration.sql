/*
  Warnings:

  - A unique constraint covering the columns `[dealerId,id]` on the table `Branch` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,ownerUserId]` on the table `Dealer` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[dealerId,id]` on the table `Role` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[dealerId,id]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `dealerId` to the `UserBranch` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Dealer" DROP CONSTRAINT "Dealer_ownerUserId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_roleId_fkey";

-- DropForeignKey
ALTER TABLE "UserBranch" DROP CONSTRAINT "UserBranch_branchId_fkey";

-- DropForeignKey
ALTER TABLE "UserBranch" DROP CONSTRAINT "UserBranch_userId_fkey";

-- AlterTable
ALTER TABLE "UserBranch" ADD COLUMN     "dealerId" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Branch_dealerId_id_key" ON "Branch"("dealerId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Dealer_id_ownerUserId_key" ON "Dealer"("id", "ownerUserId");

-- CreateIndex
CREATE UNIQUE INDEX "Role_dealerId_id_key" ON "Role"("dealerId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "User_dealerId_id_key" ON "User"("dealerId", "id");

-- CreateIndex
CREATE INDEX "UserBranch_dealerId_idx" ON "UserBranch"("dealerId");

-- AddForeignKey
ALTER TABLE "Dealer" ADD CONSTRAINT "Dealer_id_ownerUserId_fkey" FOREIGN KEY ("id", "ownerUserId") REFERENCES "User"("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_dealerId_roleId_fkey" FOREIGN KEY ("dealerId", "roleId") REFERENCES "Role"("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserBranch" ADD CONSTRAINT "UserBranch_dealerId_userId_fkey" FOREIGN KEY ("dealerId", "userId") REFERENCES "User"("dealerId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserBranch" ADD CONSTRAINT "UserBranch_dealerId_branchId_fkey" FOREIGN KEY ("dealerId", "branchId") REFERENCES "Branch"("dealerId", "id") ON DELETE CASCADE ON UPDATE CASCADE;
