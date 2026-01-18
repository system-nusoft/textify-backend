import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common'
import { Users } from '@prisma/client'
import { Request } from 'express'
import { sign } from 'jsonwebtoken'
import * as bcrypt from 'bcrypt'
import { SignupDto } from './dto/signup.dto'
import { UsersService } from '../users/users.service'
import { SettingsService } from '../settings/settings.service'
import { RolesService } from '../roles/roles.service'
import { ResetPasswordDto } from './dto/reset-password.dto'
import { verify } from 'jsonwebtoken'
import { SendEmailDto } from '../users/dto/send-email.dto'
// import { OrganicSignupDto } from './dto/organic-signup.dto'

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name)
  constructor(
    private usersService: UsersService,
    private settingsService: SettingsService,
    private rolesService: RolesService,
  ) {}

  public async createAccessToken(
    userId: number,
    role: string,
  ): Promise<string> {
    return sign({ userId, role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRATION,
    })
  }

  // public async validateUser(jwtPayload: JwtPayload): Promise<Users> {
  //   const user = await this.usersService.findOne(jwtPayload.userId)
  //   if (!user) {
  //     throw new UnauthorizedException('User not found.')
  //   }
  //   return user
  // }

  private static jwtExtractor(request: Request): string {
    const authHeader = request.headers.authorization

    if (!authHeader) {
      throw new UnauthorizedException('Missing Authorization token')
    }

    const [, token] = authHeader.split(' ')

    return token
  }

  public returnJwtExtractor(): (request: Request) => string {
    const jwtExtractor = AuthService.jwtExtractor
    return jwtExtractor
  }

  public async signup(signupDto: SignupDto): Promise<Users> {
    const hashedPassword = await bcrypt.hash(signupDto.password, 10)
    signupDto.password = hashedPassword
    return this.usersService.createUser(signupDto)
  }

  // public async signin(signinDto: SigninDto): Promise<{
  //   username: string
  //   jwtToken: string
  //   companyId: number
  //   userId: number
  // }> {
  //   const user = await this.usersService.findByUsername(signinDto.username)
  //   let match: any
  //   if (user) {
  //     match = await this.usersService.matchPassword(signinDto.password, user)
  //   }

  //   if (!user && !match) {
  //     throw new NotFoundException('Username or password is invalid')
  //   }

  //   const role = await this.rolesService.findOne(user.roleId)

  //   // Check or update default settings
  //   await this.settingsService.upsertDefaults(user.id)
  //   const jwtToken = await this.createAccessToken(user.id, role.name)

  //   return {
  //     username: user.username,
  //     jwtToken,
  //     companyId: user.companyId,
  //     userId: user.id,
  //   }
  // }

  async validateUser(username: string, password: string) {
    let user = await this.usersService.findByUsername(username)
    user = user ? user : await this.usersService.findByEmail(username)
    let match: any
    if (user) {
      match = await this.usersService.matchPassword(password, user)
    }
    if (!user || !match) {
      return null
    }
    return user
  }

  public async signin(user: Users) {
    const role = await this.rolesService.findOne(user.roleId)

    // Check or update default settings
    await this.settingsService.upsertDefaults(user.id)
    const jwtToken = await this.createAccessToken(user.id, role.name)

    return {
      username: user.username || user.name,
      jwtToken,
      companyId: user.companyId,
      userId: user.id,
      role: role.name,
      email: user.email,
    }
  }

  public async validateResetPasswordToken(userId: number, token: string) {
    try {
      const user = await this.usersService.findOne(userId)
      if (!user) {
        throw new BadRequestException(
          'User is not found, cannot validate token',
        )
      }
      const secret = process.env.JWT_SECRET + user.password
      const payload = await verify(token, secret)
      if (payload) {
        return {
          message: 'Token verfied successfully',
        }
      }
    } catch (err) {
      throw new BadRequestException(err.message)
    }
  }

  public async resetForgotPassword(
    userId: number,
    resetPasswordDto: ResetPasswordDto,
  ) {
    try {
      const { token, password } = resetPasswordDto
      const user = await this.usersService.findOne(userId)
      if (!user) {
        throw new BadRequestException('User not found')
      }
      if (await this.validateResetPasswordToken(user.id, token)) {
        await this.usersService.setNewPasswordByUserId(userId, password)
      } else {
        throw new BadRequestException('Token is invalid')
      }
    } catch (err) {
      throw new BadRequestException(err.message)
    }
  }

  public async sendForgotPasswordEmail(sendEmailDto: SendEmailDto) {
    return await this.usersService.sendForgotPasswordEmail(sendEmailDto)
  }

  async findRoleById(roleId: number) {
    return await this.rolesService.findOne(roleId)
  }

  // public async organicSignup(organicSignup: OrganicSignupDto): Promise<any> {
  //   const { external, did, numberOrigin } = organicSignup
  //   if (external === true) {
  //     if (!did) {
  //       throw new BadRequestException('Please provide the DID')
  //     }
  //   } else {
  //     if (!numberOrigin) {
  //       throw new BadRequestException('Please provide the Number Origin')
  //     }
  //   }

  //   // Add/Validate payment card
  //   const paymentMethod = await this.usersService.createPaymentMethod(organicSignup)

  //   if (paymentMethod) {
  //   }
  //   // const hashedPassword = await bcrypt.hash(organicSignup.password, 10)
  //   // organicSignup.password = hashedPassword
  //   // return this.usersService.createUser(organicSignup)
  // }
}
