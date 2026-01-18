import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { Status, Users } from '@prisma/client'
import { Strategy } from 'passport-local'
import { AuthService } from '../auth.service'
import { ROLE } from '../../roles/enum'

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super()
  }

  async validate(username: string, password: string): Promise<Users> {
    // const user = await this.authService.validateUser(jwtPayload);
    const user: any = await this.authService.validateUser(username, password)
    if (!user) {
      throw new UnauthorizedException(
        'Username/Email or password is incorrect!',
      )
    }
    const inactiveError = `Your account isn't active yet, please contact admin for support`
    const role = await this.authService.findRoleById(user.roleId)
    if (
      user.status !== Status.ACTIVE ||
      (role.name !== ROLE.SUPERADMIN_FULL && user.companies?.status !== Status.ACTIVE)
    ) {
      throw new UnauthorizedException(inactiveError)
    }
    if (
      role.name === ROLE.USER &&
      user.UsersDids &&
      user.UsersDids.length === 0
    ) {
      throw new UnauthorizedException(inactiveError)
    }
    return user
  }
}
