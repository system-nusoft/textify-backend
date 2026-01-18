import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsDate, IsNotEmpty, IsNumber, IsString } from 'class-validator'

export class CreateStripeSubscriptionItemDto {
  @ApiProperty({ description: 'Stripe product name' })
  @IsNumber()
  @IsNotEmpty()
  stripeSubscriptionId: number

  @ApiProperty({ description: 'Stripe product id' })
  @IsNumber()
  @IsNotEmpty()
  messageUsage: number

  @ApiProperty({ description: 'Active date from' })
  @IsNotEmpty()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  currentPeriodStart: Date

  @ApiProperty({ description: 'Active date from' })
  @IsNotEmpty()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  currentPeriodEnd: Date

  @ApiProperty({ description: 'Stripe product id' })
  @IsString()
  @IsNotEmpty()
  stripeItemId: string
}

/*
  stripeSubscriptionId: number;
  messageUsage: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  stripeItemId: string;
*/
