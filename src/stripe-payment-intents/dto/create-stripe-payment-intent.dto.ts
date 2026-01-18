import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'

export class CreateStripePaymentIntentDto {
  @ApiProperty({ description: 'Payment intent id' })
  @IsString()
  @IsOptional()
  paymentIntentId?: string

  @ApiProperty({ description: 'Customer id' })
  @IsString()
  @IsOptional()
  customerId?: string
}
