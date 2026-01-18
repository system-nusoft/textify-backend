import { Module } from '@nestjs/common'
import { AuthModule } from 'src/auth/auth.module'
import { PrismaService } from 'src/prisma/prisma.service'
import { StripeProductsRepository } from './repositories/stripe-products.repository'
import { StripeProductsController } from './stripe-products.controller'
import { StripeProductsService } from './stripe-products.service'

@Module({
  imports: [AuthModule],
  controllers: [StripeProductsController],
  providers: [StripeProductsService, PrismaService, StripeProductsRepository],
})
export class StripeProductsModule {}
