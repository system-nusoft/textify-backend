import { IsEnum, IsNotEmpty } from 'class-validator'
import { ROLE } from '../enum'

export class CreateRoleDto {
  @IsEnum(ROLE)
  @IsNotEmpty()
  name: string
}
