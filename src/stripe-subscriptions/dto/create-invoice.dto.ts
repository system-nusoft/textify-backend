import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsDate, IsNotEmpty, IsNumber, IsString } from 'class-validator'

export class CreateInvoiceDto {
  @ApiProperty({ description: 'User Id' })
  @IsNumber()
  @IsNotEmpty()
  userId: number

  @ApiProperty({ description: 'Period start' })
  @IsNotEmpty()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  periodStart: Date

  @ApiProperty({ description: 'Period end' })
  @IsNotEmpty()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  periodEnd: Date


  @ApiProperty({ description: 'Status' })
  @IsNotEmpty()
  @IsNumber()
  status: number

  @ApiProperty({ description: 'PDF link' })
  @IsNotEmpty()
  @IsString()
  pdfLink: string

  @ApiProperty({ description: 'Amount Paid' })
  @IsNotEmpty()
  @IsNumber()
  amountPaid: number

  @ApiProperty({ description: 'Amount' })
  @IsNotEmpty()
  @IsNumber()
  amount: number

  @ApiProperty({ description: 'Stripe Invoice Id' })
  @IsNotEmpty()
  @IsString()
  stripeInvoiceId: string
}
