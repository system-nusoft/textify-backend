/*
  Warnings:

  - You are about to drop the column `companiesId` on the `stripeProducts` table. All the data in the column will be lost.
  - You are about to drop the column `messageLimitPriceId` on the `stripeProducts` table. All the data in the column will be lost.
  - You are about to drop the column `companyId` on the `stripeSubscriptions` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `stripeProducts` DROP FOREIGN KEY `stripeProducts_companiesId_fkey`;

-- DropForeignKey
ALTER TABLE `stripeSubscriptions` DROP FOREIGN KEY `stripeSubscriptions_companyId_fkey`;

-- AlterTable
ALTER TABLE `companies` ADD COLUMN `billedExternally` BOOLEAN NULL;

-- AlterTable
ALTER TABLE `dids` ADD COLUMN `external` BOOLEAN NULL,
    ADD COLUMN `numberOrigin` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `stripeProducts` DROP COLUMN `companiesId`,
    DROP COLUMN `messageLimitPriceId`,
    ADD COLUMN `messageLimit` INTEGER NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `stripeSubscriptions` DROP COLUMN `companyId`,
    ADD COLUMN `didId` INTEGER NULL,
    ADD COLUMN `userId` INTEGER NULL;

-- AlterTable
ALTER TABLE `users` ADD COLUMN `stripeCustomerId` VARCHAR(191) NULL,
    ADD COLUMN `stripeProductId` INTEGER NULL;

-- CreateTable
CREATE TABLE `creditCards` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `brand` VARCHAR(191) NOT NULL,
    `month` VARCHAR(191) NOT NULL,
    `year` VARCHAR(191) NOT NULL,
    `last4` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deletedAt` DATETIME(3) NULL,
    `stripeSubscriptionId` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `invoices` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deletedAt` DATETIME(3) NULL,
    `userId` INTEGER NULL,
    `periodStart` DATETIME(3) NULL,
    `periodEnd` DATETIME(3) NULL,
    `status` INTEGER NULL,
    `pdfLink` VARCHAR(191) NULL,
    `amountPaid` DOUBLE NULL,
    `amount` DOUBLE NULL,
    `stripeInvoiceId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_stripeProductId_fkey` FOREIGN KEY (`stripeProductId`) REFERENCES `stripeProducts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stripeSubscriptions` ADD CONSTRAINT `stripeSubscriptions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `creditCards` ADD CONSTRAINT `creditCards_stripeSubscriptionId_fkey` FOREIGN KEY (`stripeSubscriptionId`) REFERENCES `stripeSubscriptions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `invoices` ADD CONSTRAINT `invoices_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
