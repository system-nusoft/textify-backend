import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber } from 'class-validator'

export class CreateUsersDidsDto {
  @ApiProperty({ description: 'User id' })
  @IsNumber()
  @IsNotEmpty()
  userId: number

  @ApiProperty({ description: 'Did id' })
  @IsNumber()
  @IsNotEmpty()
  didId: number
}
