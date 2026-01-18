import { ApiProperty, OmitType } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'
import { UpdateUserDto } from './update-user.dto'

export class UpdateSelfDto extends OmitType(UpdateUserDto, [
  'dids',
  'companyId',
  'status',
]) {
  @ApiProperty({ description: 'Device token' })
  @IsString()
  @IsOptional()
  deviceToken: string
}
