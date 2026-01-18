import { PartialType } from '@nestjs/swagger'
import { CreateStripeSubscriptionItemDto } from './create-stripe-subscription-item.dto'

export class UpdateStripeSubscriptionItemDto extends PartialType(
  CreateStripeSubscriptionItemDto,
) {}
