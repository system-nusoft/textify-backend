import { Injectable } from '@nestjs/common'
import { AuthService } from 'src/auth/auth.service'
import { CreateStripeSubscriptionItemDto } from './dto/create-stripe-subscription-item.dto'
import { UpdateStripeSubscriptionItemDto } from './dto/update-stripe-subscription-item.dto'
import { StripeSubscriptionItemsRepository } from './repositories/stripe-subscription-items.repository'

@Injectable()
export class StripeSubscriptionItemsService {
  constructor(
    private readonly repository: StripeSubscriptionItemsRepository,
    private readonly authService: AuthService,
  ) {}

  public async create(
    createStripeSubscriptionItemDto: CreateStripeSubscriptionItemDto,
  ) {
    return this.repository.create(createStripeSubscriptionItemDto)
  }

  public findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number) {
    return this.repository.findOne(id)
  }

  public async update(
    id: number,
    updateStripeSubscriptionItemDto: UpdateStripeSubscriptionItemDto,
  ) {
    return this.repository.update(id, updateStripeSubscriptionItemDto)
  }

  public async remove(id: number) {
    return this.repository.remove(id)
  }
}
