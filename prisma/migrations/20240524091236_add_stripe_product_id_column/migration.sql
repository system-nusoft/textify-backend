-- AlterTable
ALTER TABLE `companies` ADD COLUMN `stripeProductId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `companies` ADD CONSTRAINT `companies_stripeProductId_fkey` FOREIGN KEY (`stripeProductId`) REFERENCES `stripeProducts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
