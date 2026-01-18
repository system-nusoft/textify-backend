-- CreateTable
CREATE TABLE `scheduledMessagesAttachments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `s3ObjectKey` VARCHAR(191) NOT NULL,
    `scheduledMessageId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `scheduledMessagesAttachments` ADD CONSTRAINT `scheduledMessagesAttachments_scheduledMessageId_fkey` FOREIGN KEY (`scheduledMessageId`) REFERENCES `scheduledMessages`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
