import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsDate,
  IsDecimal,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'

export class CreateStripeProductDto {
  @ApiProperty({ description: 'Stripe product name' })
  @IsString()
  @IsOptional()
  stripeProductName?: string

  @ApiProperty({ description: 'Stripe product id' })
  @IsString()
  @IsOptional()
  stripeProductId?: string

  @ApiProperty({ description: 'Coupon code' })
  @IsString()
  @IsOptional()
  couponCode?: string

  @ApiProperty({ description: 'Monthly rate' })
  @IsDecimal()
  @IsOptional()
  monthlyRate?: number

  @ApiProperty({ description: 'Initial setup' })
  @IsDecimal()
  @IsOptional()
  initialSetup?: number

  @ApiProperty({ description: 'Free months' })
  @IsNumber()
  @IsOptional()
  freeMonths?: number

  @ApiProperty({ description: 'Message threshold' })
  @IsNumber()
  @IsOptional()
  messageThreshold?: number

  @ApiProperty({ description: 'Message rate' })
  @IsDecimal()
  @IsOptional()
  messageRate?: number

  @ApiProperty({ description: 'Active date from' })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  activeDateFrom?: Date

  @ApiProperty({ description: 'active date to' })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  activeDateTo?: Date

  @ApiProperty({ description: 'Monthly rate price id' })
  @IsString()
  @IsOptional()
  monthlyRatePriceId?: string

  @ApiProperty({ description: 'Message rate price id' })
  @IsString()
  @IsOptional()
  messageRatePriceId?: string

  @ApiProperty({ description: 'Initial setup price id' })
  @IsString()
  @IsOptional()
  initialSetupPriceId?: string

  @ApiProperty({ description: 'Message limit price id' })
  @IsNumber()
  @IsOptional()
  messageLimitPriceId?: number
}
