import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber, IsString } from 'class-validator'

export class CreateGroupsContactsDto {
  @ApiProperty({ description: 'Group Id' })
  @IsNumber()
  @IsNotEmpty()
  groupId: number

  @ApiProperty({ description: 'Phone Number' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string
}
