-- AlterTable
ALTER TABLE `events` ADD COLUMN `failedCounts` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `scheduledMessages` ADD COLUMN `failedCounts` INTEGER NOT NULL DEFAULT 0;
