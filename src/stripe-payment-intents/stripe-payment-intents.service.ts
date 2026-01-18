import { Injectable } from '@nestjs/common'
import { AuthService } from 'src/auth/auth.service'
import { CreateStripePaymentIntentDto } from './dto/create-stripe-payment-intent.dto'
import { UpdateStripePaymentIntentDto } from './dto/update-stripe-payment-intent.dto'
import { StripePaymentIntentsRepository } from './repositories/stripe-payment-intents.repository'

@Injectable()
export class StripePaymentIntentsService {
  constructor(
    private readonly repository: StripePaymentIntentsRepository,
    private readonly authService: AuthService,
  ) {}

  public async create(
    createStripePaymentIntentDto: CreateStripePaymentIntentDto,
  ) {
    return await this.repository.create(createStripePaymentIntentDto)
  }

  public findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number) {
    return await this.repository.findOne(id)
  }

  public async update(
    id: number,
    updateStripePaymentIntentDto: UpdateStripePaymentIntentDto,
  ) {
    return await this.repository.update(id, updateStripePaymentIntentDto)
  }

  public async remove(id: number) {
    return await this.repository.remove(id)
  }
}
