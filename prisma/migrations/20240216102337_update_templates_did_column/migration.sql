/*
  Warnings:

  - You are about to drop the column `userId` on the `templates` table. All the data in the column will be lost.
  - Added the required column `didId` to the `templates` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `templates` DROP FOREIGN KEY `templates_userId_fkey`;

-- AlterTable
ALTER TABLE `templates` DROP COLUMN `userId`,
    ADD COLUMN `didId` INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE `templates` ADD CONSTRAINT `templates_didId_fkey` FOREIGN KEY (`didId`) REFERENCES `dids`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
