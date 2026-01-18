import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateStripeSubscriptionDto } from '../dto/create-stripe-subscription.dto'
import { Invoices, StripeSubscriptions } from '@prisma/client'
import { UpdateStripeSubscriptionDto } from '../dto'
import { UpdateStripeSubscriptionItemDto } from '../../stripe-subscription-items/dto'

@Injectable()
export class StripeSubscriptionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createStripeSubscriptionDto: CreateStripeSubscriptionDto,
  ): Promise<StripeSubscriptions> {
    return await this.prisma.stripeSubscriptions.create({
      data: createStripeSubscriptionDto,
    })
  }

  public async findAll(): Promise<StripeSubscriptions[]> {
    return await this.prisma.stripeSubscriptions.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<StripeSubscriptions> {
    return await this.prisma.stripeSubscriptions.findUnique({
      where: {
        id,
      },
    })
  }

  public async remove(id: number): Promise<StripeSubscriptions> {
    return await this.prisma.stripeSubscriptions.delete({
      where: {
        id,
      },
    })
  }

  public async findBySubscriptionId(
    subscriptionId: string,
  ): Promise<StripeSubscriptions> {
    return await this.prisma.stripeSubscriptions.findFirst({
      where: {
        subscriptionId,
      },
    })
  }

  public async updateSubscription(
    id: number,
    updateStripeSubscriptionDto: UpdateStripeSubscriptionDto,
  ) {
    return await this.prisma.stripeSubscriptions.update({
      where: {
        id,
      },
      data: {
        ...updateStripeSubscriptionDto,
      },
    })
  }

  public async getSubscriptionItemsBySubscriptionId(
    subscriptionId: string,
  ): Promise<StripeSubscriptions> {
    return await this.prisma.stripeSubscriptions.findFirst({
      where: {
        subscriptionId,
      },
      include: {
        stripeSubscriptionItems: true,
      },
    })
  }

  public async updateStripeSubscriptionItem(
    id: number,
    updateStripeSubscriptionItemDto: UpdateStripeSubscriptionItemDto,
  ) {
    return await this.prisma.stripeSubscriptionItems.update({
      where: {
        id,
      },
      data: {
        ...updateStripeSubscriptionItemDto,
      },
    })
  }

  public async findUserByStripeCustomerId(stripeCustomerId: string) {
    return await this.prisma.users.findFirst({
      where: {
        stripeCustomerId,
      },
    })
  }

  public async findInvoiceByStripeInvoiceId(stripeInvoiceId: string) {
    return await this.prisma.invoices.findFirst({
      where: {
        stripeInvoiceId,
      },
    })
  }

  public async saveInvoice(invoice: Invoices, invoiceExists: boolean) {
    if (invoiceExists) {
      return await this.prisma.invoices.update({
        where: {
          id: invoice.id,
        },
        data: {
          ...invoice,
        },
      })
    } else {
      return await this.prisma.invoices.create({
        data: {
          ...invoice,
        },
      })
    }
    // return await this.prisma.invoices.upsert({
    //   where: {
    //     id: invoice.id,
    //   },
    //   update: {
    //     ...invoice,
    //   },
    //   create: {
    //     ...invoice,
    //   },
    // })
  }
}
