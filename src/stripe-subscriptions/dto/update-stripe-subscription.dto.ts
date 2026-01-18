import { PartialType } from '@nestjs/swagger';
import { CreateStripeSubscriptionDto } from './create-stripe-subscription.dto';

export class UpdateStripeSubscriptionDto extends PartialType(CreateStripeSubscriptionDto) {}
