import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { Users } from '@prisma/client'
import { Strategy } from 'passport-jwt'
import { AuthService } from '../auth.service'
import { JwtPayload } from '../dto/jwt-payload'
import { UsersService } from '../../users/users.service'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: authService.returnJwtExtractor(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    })
  }

  async validate(jwtPayload: JwtPayload): Promise<Users> {
    // const user = await this.authService.validateUser(jwtPayload);
    const user: any = await this.usersService.findOne(jwtPayload.userId)
    if (!user) {
      throw new UnauthorizedException('User not found.')
    }
    user.jwtPayload = jwtPayload
    return user
  }
}
