import { IsNotEmpty, ValidateNested } from 'class-validator'
import { UserDto } from '../../users/dto/user.dto'
import { Type } from 'class-transformer'

export class CreateUserDto {
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => UserDto)
  users: UserDto[]
}
