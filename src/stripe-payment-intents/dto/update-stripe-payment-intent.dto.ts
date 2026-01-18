import { PartialType } from '@nestjs/swagger';
import { CreateStripePaymentIntentDto } from './create-stripe-payment-intent.dto';

export class UpdateStripePaymentIntentDto extends PartialType(CreateStripePaymentIntentDto) {}
