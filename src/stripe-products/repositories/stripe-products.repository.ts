import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateStripeProductDto } from '../dto/create-stripe-product.dto'
import { UpdateStripeProductDto } from '../dto/update-stripe-product.dto'
import { StripeProducts } from '@prisma/client'

@Injectable()
export class StripeProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createStripeProductDto: CreateStripeProductDto,
  ): Promise<StripeProducts> {
    return await this.prisma.stripeProducts.create({
      data: createStripeProductDto,
    })
  }

  public findAll(): Promise<any[]> {
    return this.prisma.stripeProducts.findMany({
      select: {
        id: true,
        stripeProductName: true,
        monthlyRate: true,
        initialSetup: true,
        messageRate: true
      },
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<StripeProducts> {
    return await this.prisma.stripeProducts.findUnique({
      where: {
        id,
      },
    })
  }

  public async update(
    id: number,
    updateStripeProductDto: UpdateStripeProductDto,
  ): Promise<StripeProducts> {
    return await this.prisma.stripeProducts.update({
      where: {
        id,
      },
      data: updateStripeProductDto,
    })
  }

  public async remove(id: number): Promise<StripeProducts> {
    return await this.prisma.stripeProducts.delete({
      where: {
        id,
      },
    })
  }
}
