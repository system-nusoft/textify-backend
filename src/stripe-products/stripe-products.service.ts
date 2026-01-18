import { Injectable } from '@nestjs/common'
import { CreateStripeProductDto } from './dto/create-stripe-product.dto'
import { UpdateStripeProductDto } from './dto/update-stripe-product.dto'
import { StripeProductsRepository } from './repositories/stripe-products.repository'

@Injectable()
export class StripeProductsService {
  constructor(private readonly repository: StripeProductsRepository) {}

  public async create(createStripeProductDto: CreateStripeProductDto) {
    return this.repository.create(createStripeProductDto)
  }

  public async findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number) {
    return this.repository.findOne(id)
  }

  public async update(
    id: number,
    updateStripeProuctDto: UpdateStripeProductDto,
  ) {
    return this.repository.update(id, updateStripeProuctDto)
  }

  public async remove(id: number) {
    return this.repository.remove(id)
  }
}
