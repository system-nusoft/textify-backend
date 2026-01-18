import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateStripeSubscriptionItemDto } from '../dto/create-stripe-subscription-item.dto'
import { UpdateStripeSubscriptionItemDto } from '../dto/update-stripe-subscription-item.dto'
import { StripeSubscriptionItems } from '@prisma/client'

@Injectable()
export class StripeSubscriptionItemsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createStripeSubscriptionItemDto: CreateStripeSubscriptionItemDto,
  ): Promise<StripeSubscriptionItems> {
    return await this.prisma.stripeSubscriptionItems.create({
      data: createStripeSubscriptionItemDto,
    })
  }

  public findAll(): Promise<StripeSubscriptionItems[]> {
    return this.prisma.stripeSubscriptionItems.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<StripeSubscriptionItems> {
    return await this.prisma.stripeSubscriptionItems.findUnique({
      where: {
        id,
      },
    })
  }

  public async update(
    id: number,
    updateStripeSubscriptionItemDto: UpdateStripeSubscriptionItemDto,
  ): Promise<StripeSubscriptionItems> {
    return await this.prisma.stripeSubscriptionItems.update({
      where: {
        id,
      },
      data: updateStripeSubscriptionItemDto,
    })
  }

  public async remove(id: number): Promise<StripeSubscriptionItems> {
    return await this.prisma.stripeSubscriptionItems.delete({
      where: {
        id,
      },
    })
  }
}
