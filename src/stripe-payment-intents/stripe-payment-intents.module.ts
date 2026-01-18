import { Module } from '@nestjs/common'
import { AuthModule } from 'src/auth/auth.module'
import { PrismaService } from 'src/prisma/prisma.service'
import { StripePaymentIntentsRepository } from './repositories/stripe-payment-intents.repository'
import { StripePaymentIntentsController } from './stripe-payment-intents.controller'
import { StripePaymentIntentsService } from './stripe-payment-intents.service'

@Module({
  imports: [AuthModule],
  controllers: [StripePaymentIntentsController],
  providers: [
    StripePaymentIntentsService,
    PrismaService,
    StripePaymentIntentsRepository,
  ],
})
export class StripePaymentIntentsModule {}
