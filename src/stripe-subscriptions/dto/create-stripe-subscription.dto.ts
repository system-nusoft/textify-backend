import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber, IsString } from 'class-validator'

export class CreateStripeSubscriptionDto {
  @ApiProperty({ description: 'Stripe subscription id' })
  @IsString()
  @IsNotEmpty()
  subscriptionId: string

  @ApiProperty({ description: 'Company id' })
  @IsNumber()
  @IsNotEmpty()
  companyId: number

  @ApiProperty({ description: 'Status' })
  @IsNotEmpty()
  @IsNumber()
  status: number

  @ApiProperty({ description: 'Message limit' })
  @IsNotEmpty()
  @IsNumber()
  messageLimit: number

  @ApiProperty({ description: 'Signature S3 Key' })
  @IsNotEmpty()
  @IsString()
  signatureS3Key: string
}
