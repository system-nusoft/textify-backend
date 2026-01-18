-- AlterTable
ALTER TABLE `settings` ADD COLUMN `additionalEmail` VARCHAR(191) NULL,
    ADD COLUMN `email` VARCHAR(191) NULL,
    ADD COLUMN `timeZone` VARCHAR(191) NULL;
