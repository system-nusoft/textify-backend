import { IsArray, IsNotEmpty, IsString } from 'class-validator'

export class CreateGroupDto {
  @IsNotEmpty()
  @IsString()
  name: string

  @IsNotEmpty()
  @IsArray()
  phoneNumber: string[]
}
