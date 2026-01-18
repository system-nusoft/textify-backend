import { Logger, Module } from '@nestjs/common'
import { MailerModule } from '@nestjs-modules/mailer'
import { ConfigModule } from '@nestjs/config'
import { VoipModule } from './voip/voip.module'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { AuthModule } from './auth/auth.module'
import { CompaniesModule } from './companies/companies.module'
import { ContactsModule } from './contacts/contacts.module'
import { DidsModule } from './dids/dids.module'
import { MessagesModule } from './messages/messages.module'
import { RolesModule } from './roles/roles.module'
import { SettingsModule } from './settings/settings.module'
import { StripePaymentIntentsModule } from './stripe-payment-intents/stripe-payment-intents.module'
import { StripeProductsModule } from './stripe-products/stripe-products.module'
import { StripeSubscriptionItemsModule } from './stripe-subscription-items/stripe-subscription-items.module'
import { StripeSubscriptionsModule } from './stripe-subscriptions/stripe-subscriptions.module'
import { TemplatesModule } from './templates/templates.module'
import { UsersDidsModule } from './users-dids/users-dids.module'
import { UsersModule } from './users/users.module'
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core'
import { GlobalExceptionFilter, LoggingInterceptor } from './common'
import { WebSocketsModule } from './websockets'
import { NotificationModule } from './notification'
import { EventEmitterModule } from '@nestjs/event-emitter'
import { PrismaModule } from './prisma/prisma.module'
import { ReportsModule } from './reports/reports.module'
import { ActivityHistoryModule } from './activity-history'
import { EventsModule } from './events/events.module'
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter'
import { NotesModule } from './notes/notes.module'
import { AutoResponderModule } from './auto-responder/auto-responder.module'
import { ScheduledMessagesModule } from './scheduled-messages/scheduled-messages.module'
import { ScheduleModule } from '@nestjs/schedule'
import { MulterModule } from '@nestjs/platform-express'

@Module({
  imports: [
    AuthModule,
    ScheduleModule.forRoot(),
    ConfigModule.forRoot(),
    EventEmitterModule.forRoot(),
    UsersModule,
    PrismaModule,
    CompaniesModule,
    DidsModule,
    MessagesModule,
    VoipModule,
    ContactsModule,
    StripeSubscriptionsModule,
    SettingsModule,
    RolesModule,
    TemplatesModule,
    StripePaymentIntentsModule,
    StripeProductsModule,
    StripeSubscriptionItemsModule,
    UsersDidsModule,
    WebSocketsModule,
    NotificationModule,
    ReportsModule,
    ActivityHistoryModule,
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          host: process.env.SES_HOST,
          port: process.env.SES_PORT,
          ignoreTLS: false,
          secure: true, // for 465 port
          auth: {
            user: process.env.SES_SMTP_USERNAME,
            pass: process.env.SES_SMTP_PASSWORD,
          },
        },
        preview: false,
        template: {
          dir: process.cwd() + '/email-templates',
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
        options: {
          partials: {
            dir: process.cwd() + '/email-templates' + '/partials',
            options: {
              strict: true,
            },
          },
        },
      }),
    }),
    MulterModule.register({}),
    NotesModule,
    EventsModule,
    AutoResponderModule,
    ScheduledMessagesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    Logger,
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    //{ provide: APP_GUARD, useClass: CustomAuthGuard },
    //{ provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
