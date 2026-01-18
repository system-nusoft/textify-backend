import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateStripePaymentIntentDto } from '../dto/create-stripe-payment-intent.dto'
import { UpdateStripePaymentIntentDto } from '../dto/update-stripe-payment-intent.dto'
import { StripePaymentIntents } from '@prisma/client'

@Injectable()
export class StripePaymentIntentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createStripePaymentIntentDto: CreateStripePaymentIntentDto,
  ): Promise<StripePaymentIntents> {
    return await this.prisma.stripePaymentIntents.create({
      data: createStripePaymentIntentDto,
    })
  }

  public findAll(): Promise<StripePaymentIntents[]> {
    return this.prisma.stripePaymentIntents.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<StripePaymentIntents> {
    return await this.prisma.stripePaymentIntents.findUnique({
      where: {
        id,
      },
    })
  }

  public async update(
    id: number,
    updateStripePaymentIntentDtoDto: UpdateStripePaymentIntentDto,
  ): Promise<StripePaymentIntents> {
    return await this.prisma.stripePaymentIntents.update({
      where: {
        id,
      },
      data: updateStripePaymentIntentDtoDto,
    })
  }

  public async remove(id: number): Promise<StripePaymentIntents> {
    return await this.prisma.stripePaymentIntents.delete({
      where: {
        id,
      },
    })
  }
}
