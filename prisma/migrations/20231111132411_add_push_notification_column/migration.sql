-- AlterTable
ALTER TABLE `settings` ADD COLUMN `pushNotification` BOOLEAN NULL,
    MODIFY `emailNotification` BOOLEAN NULL,
    MODIFY `audioNotification` BOOLEAN NULL;
