-- AlterTable
ALTER TABLE `messages` MODIFY `content` TEXT NULL;

-- AlterTable
ALTER TABLE `notes` MODIFY `content` TEXT NOT NULL;

-- AlterTable
ALTER TABLE `scheduledMessages` MODIFY `content` TEXT NOT NULL;

-- AlterTable
ALTER TABLE `templates` MODIFY `content` TEXT NOT NULL;
