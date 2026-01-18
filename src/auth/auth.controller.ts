import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CONSTANTS } from '../app.constants'
import { AuthService } from './auth.service'
import { SigninDto } from './dto/signin.dto'
import { SignupDto } from './dto/signup.dto'
import { LocalAuthGuard } from './guards'
import { SendEmailDto } from '../users/dto/send-email.dto'
import { ResetPasswordDto } from './dto/reset-password.dto'
import { VerifyTokenDto } from './dto/verify-token.dto'
// import { OrganicSignupDto } from './dto/organic-signup.dto'

@ApiBearerAuth()
@ApiTags('Auth')
@ApiForbiddenResponse({ description: 'Access denied' })
@Controller(CONSTANTS.ENDPOINTS.USER)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  public async signup(@Body() signupDto: SignupDto) {
    return { data: await this.authService.signup(signupDto) }
  }

  @Post('signin')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  public async signin(@Request() req, @Body() signinDto: SigninDto) {
    return { data: await this.authService.signin(req.user) }
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  public async forgotPassword(@Body() sendEmailDto: SendEmailDto) {
    return {
      data: await this.authService.sendForgotPasswordEmail(sendEmailDto),
    }
  }

  // Validate reset password token
  @Post('verify-token/:userId')
  @HttpCode(HttpStatus.OK)
  public async validateResetPasswordToken(
    @Param('userId') userId: number,
    @Body() verifyTokenDto: VerifyTokenDto,
  ) {
    const { token } = verifyTokenDto
    return {
      data: await this.authService.validateResetPasswordToken(userId, token),
    }
  }

  @Post('reset-password/:userId')
  @HttpCode(HttpStatus.OK)
  public async resetForgotPassword(
    @Param('userId') userId: number,
    @Body() resetPasswordDto: ResetPasswordDto,
  ) {
    return {
      data: await this.authService.resetForgotPassword(
        userId,
        resetPasswordDto,
      ),
    }
  }

  // @Post('organic-signup')
  // public async organicSignup(@Body() organicSignupDto: OrganicSignupDto) {
  //   return { data: await this.authService.organicSignup(organicSignupDto) }
  // }
}
