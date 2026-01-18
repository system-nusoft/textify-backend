import { Module } from '@nestjs/common'
import { StripeSubscriptionsController } from './stripe-subscriptions.controller'
import { StripeSubscriptionsService } from './stripe-subscriptions.service'
import { StripeSubscriptionsRepository } from './repositories/stripe-subscriptions.repository'
import { StripeModule } from '../stripe/stripe.module'
import { NotificationModule } from '../notification'

@Module({
  imports: [
    NotificationModule,
    StripeModule.forRootAsync({
      useFactory: () => ({
        apiKey: process.env.STRIPE_API_KEY,
        options: {
          apiVersion: '2024-04-10',
        },
        webhookConfig: {
          requestBodyProperty: 'rawBody',
          stripeSecrets: {
            account: process.env.STRIPE_WEBHOOK_SECRET,
          },
        },
      }),
    }),
  ],
  controllers: [StripeSubscriptionsController],
  providers: [StripeSubscriptionsService, StripeSubscriptionsRepository],
  exports: [StripeSubscriptionsService],
})
export class StripeSubscriptionsModule {}
