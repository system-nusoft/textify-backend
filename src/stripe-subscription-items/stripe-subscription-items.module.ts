import { Module } from '@nestjs/common'
import { AuthModule } from 'src/auth/auth.module'
import { PrismaService } from 'src/prisma/prisma.service'
import { StripeSubscriptionItemsRepository } from './repositories/stripe-subscription-items.repository'
import { StripeSubscriptionItemsController } from './stripe-subscription-items.controller'
import { StripeSubscriptionItemsService } from './stripe-subscription-items.service'

@Module({
  imports: [AuthModule],
  controllers: [StripeSubscriptionItemsController],
  providers: [
    StripeSubscriptionItemsService,
    PrismaService,
    StripeSubscriptionItemsRepository,
  ],
})
export class StripeSubscriptionItemsModule {}
