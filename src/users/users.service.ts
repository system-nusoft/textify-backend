import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import { Companies, Dids, Status, Users } from '@prisma/client'
import { UserDto } from './dto/user.dto'
import { DidsService } from '../dids/dids.service'
import { PrismaService } from '../prisma/prisma.service'
import { UpdateUserDto } from './dto/update-user.dto'
import { SignupDto } from '../auth/dto/signup.dto'
import { UpdateSelfDto } from './dto/update-self.dto'
import { SettingsService } from '../settings/settings.service'
import { SettingDto } from '../settings/dto/setting.dto'
import { UpdatePasswordDto } from './dto/update-password.dto'
import { DeletionResponseDto } from '../common'
import {
  ActivityHistoryService,
  ActionsEnum,
  ActivityHistoryDto,
} from '../activity-history'
import { CreateDidDto } from '../dids/dto/create-did.dto'
import { sign } from 'jsonwebtoken'
import { SendEmailDto } from './dto/send-email.dto'
import { EmailService } from '../notification/email.service'
import { RolesService } from '../roles/roles.service'

@Injectable()
export class UsersService {
  private logger = new Logger(UsersService.name)

  constructor(
    // private readonly repository: UsersRepository,
    // private readonly authService: AuthService,
    private readonly didsService: DidsService,
    private readonly prismaService: PrismaService,
    private readonly settingsService: SettingsService,
    private readonly activityHistoryService: ActivityHistoryService,
    private readonly emailService: EmailService,
    private readonly rolesService: RolesService,
  ) {}

  // public async signup(signupDto: SignupDto): Promise<Users> {
  //   const hashedPassword = await bcrypt.hash(signupDto.password, 10)
  //   signupDto.password = hashedPassword
  //   return this.createUser(signupDto)
  // }

  // public async signin(signinDto: SigninDto): Promise<{
  //   username: string
  //   jwtToken: string
  //   companyId: number
  //   userId: number
  // }> {
  //   const user = await this.findByName(signinDto.username)
  //   const match = await this.checkPassword(signinDto.password, user)

  //   if (!match) {
  //     throw new NotFoundException('Invalid credentials.')
  //   }

  //   const jwtToken = await this.authService.createAccessToken(user.id)

  //   return {
  //     username: user.username,
  //     jwtToken,
  //     companyId: user.companyId,
  //     userId: user.id,
  //   }
  // }

  public async findByUsername(username: string): Promise<Users> {
    const user = await this.prismaService.users.findFirst({
      where: {
        username,
      },
      include: {
        companies: true,
        UsersDids: {
          where: {
            deletedAt: null,
            dids: {
              status: {
                in: [Status.ACTIVE],
              },
            },
          },
        },
      },
    })

    return user
  }

  public async matchPassword(password: string, user: Users): Promise<boolean> {
    const match = await bcrypt.compare(password, user.password)
    return match
  }

  // public findAll() {
  //   // throw new UnauthorizedError('Não autorizado')
  //   return this.repository.findAll()
  // }

  public async findOne(id: number): Promise<Users> {
    const user = await this.prismaService.users.findUnique({
      where: {
        id,
      },
      include: {
        companies: true,
      },
    })

    if (!user) {
      throw new NotFoundException('User not found')
    }

    return user
  }

  public async update(id: number, updateDto: UpdateSelfDto | UpdateUserDto) {
    const { username } = updateDto
    if (username) {
      await this._isUsernameAvailable(username, id)
    }
    const { email } = updateDto
    if (email) {
      await this._isEmailAvailable(email, id)
    }
    const user = await this.prismaService.users.findUnique({
      where: {
        id,
      },
    })
    const updatedUser = await this.prismaService.users.update({
      where: {
        id,
      },
      data: updateDto,
    })
    const { roleId } = updateDto
    if (roleId && roleId !== user.roleId) {
      // Role is being updated
      const role = await this.rolesService.findOne(roleId)
      let portal = process.env.WEB_PORTAL
      if (role.name !== 'User') {
        portal = process.env.ADMIN_PORTAL
      }
      await this.emailService.sendMail(
        updatedUser.email,
        'Textify Permission Updated',
        {
          portalLink: portal,
          username: updatedUser.name || updatedUser.username,
          permission: role.name,
        },
        'permissions-updated',
      )
    }
    // Don't log activity if it's coming from User app
    if (updateDto instanceof UpdateUserDto) {
      this.activityHistoryService.create(
        new ActivityHistoryDto(
          updatedUser.username,
          ActionsEnum.USER_UPDATED,
          updatedUser.updatedAt,
          updatedUser.companyId,
        ),
      )
    }
    return updatedUser
  }

  public async remove(id: number) {
    await this.didsService.deleteDidsByUserId(id)
    const user = await this.prismaService.users.delete({
      where: {
        id,
      },
    })
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        user.username,
        ActionsEnum.USER_DELETED,
        new Date(),
        user.companyId,
      ),
    )
    return new DeletionResponseDto(id)
  }

  public async removeDeviceToken(id: number) {
    const updateDeviceTokenDto = new UpdateSelfDto()
    updateDeviceTokenDto.deviceToken = null
    return await this.update(id, updateDeviceTokenDto)
  }

  public async create(userDto: UserDto) {
    const defaultPassword = userDto.username
    const hashedPassword = await bcrypt.hash(
      userDto.password ? userDto.password : defaultPassword,
      10,
    )
    userDto.password = hashedPassword
    const { dids } = userDto
    delete userDto.dids
    const user = await this.createUser(userDto)
    // Send email to set password
    const resetLink = await this.createForgotPasswordLink(user, '72h')
    await this.emailService.sendMail(
      user.email,
      'Textify invitation to join',
      { resetLink: resetLink, username: user.name || user.username },
      'user-invitation',
    )
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        user.username,
        ActionsEnum.USER_CREATED,
        user.createdAt,
        user.companyId,
      ),
    )
    if (dids) {
      dids.forEach(did => {
        did.companyId = user.companyId
        Promise.resolve(this.didsService.createOrAssignDid(did, user.id))
      })
    }
    return user
  }

  public async createUser(signupDto: SignupDto | UserDto): Promise<Users> {
    await this._isUsernameAvailable(signupDto.username)
    await this._isEmailAvailable(signupDto.email)
    return this.prismaService.users.create({
      data: signupDto,
      include: {
        companies: {
          select: {
            name: true,
            email: true,
            createdAt: true,
          },
        },
      },
    })
  }

  public async updateUserSettingsById(id: number, settingDto: SettingDto) {
    return await this.settingsService.upsert(id, settingDto)
  }

  public async updateUserPasswordById(
    id: number,
    updatePasswordDto: UpdatePasswordDto,
  ) {
    const { currentPassword, newPassword } = updatePasswordDto
    const user = await this.findOne(id)
    const match = await this.matchPassword(currentPassword, user)
    if (!match) {
      throw new NotFoundException(`Password doesn't match`)
    }

    await this.prismaService.users.update({
      where: {
        id,
      },
      data: {
        password: await bcrypt.hash(newPassword, 10),
      },
    })
    return {
      message: 'Successfully Updated',
    }
  }

  private async _isUsernameAvailable(username: string, id: number = null) {
    const user = await this.findByUsername(username)
    if (user && user.id !== id) {
      throw new BadRequestException(`Username ${username} not available`)
    }
    return user
  }

  private async _isEmailAvailable(email: string, id: number = null) {
    const user = await this.findByEmail(email)
    if (user && user.id !== id) {
      throw new BadRequestException(`Email ${email} not available`)
    }
    return user
  }

  public async validateUsernamesAvailability(usernames: string[]) {
    // Find repeated values
    const repeatedUsernames = usernames.filter(
      (value, index, self) => self.indexOf(value) !== index,
    )
    if (repeatedUsernames.length > 0) {
      throw new BadRequestException(
        `Requested username(s) should not repeat: ${repeatedUsernames}`,
      )
    }

    const users = await this.prismaService.users.findMany({
      where: {
        username: {
          in: usernames,
        },
      },
    })

    const existingUsernames = users.map(user => user.username)
    if (existingUsernames.length > 0) {
      throw new BadRequestException(
        `Username(s) already in use: ${existingUsernames}`,
      )
    }
  }

  public async validateEmailsAvailability(emails: string[]) {
    // Find repeated values
    const repeatedEmails = emails.filter(
      (value, index, self) => self.indexOf(value) !== index,
    )
    if (repeatedEmails.length > 0) {
      throw new BadRequestException(
        `Requested email(s) should not repeat: ${repeatedEmails}`,
      )
    }

    const users = await this.prismaService.users.findMany({
      where: {
        email: {
          in: emails,
        },
      },
    })

    const existingEmails = users.map(user => user.email)
    if (existingEmails.length > 0) {
      throw new BadRequestException(
        `Emails(s) already in use: ${existingEmails}`,
      )
    }
  }

  public async validateRepeatingDIDs(dids: string[]) {
    // Find repeated values
    const repeatedDIDs = dids.filter(
      (value, index, self) => self.indexOf(value) !== index,
    )
    if (repeatedDIDs.length > 0) {
      throw new BadRequestException(
        `Requested did(s) should not repeat: ${repeatedDIDs}`,
      )
    }
    // return await this.didsService.validateDIDsAvailability(dids)
  }

  public async createDID(id: number, createDidDto: CreateDidDto) {
    try {
      const { did } = createDidDto
      const user = await this.findOne(+id)
      createDidDto.companyId = user.companyId
      return await this.didsService.createOrAssignDid(createDidDto, user.id)
    } catch (err) {
      this.logger.log('Error creating DIDs')
      this.logger.log(err)
      throw new BadRequestException(err.message)
    }
  }

  public async findByEmail(email: string): Promise<Users> {
    const user = await this.prismaService.users.findFirst({
      where: {
        email,
      },
      include: {
        companies: true,
        UsersDids: {
          where: {
            deletedAt: null,
            dids: {
              status: {
                in: [Status.ACTIVE],
              },
            },
          },
        },
      },
    })

    return user
  }

  public async setNewPasswordByUserId(id: number, newPassword: string) {
    await this.prismaService.users.update({
      where: {
        id,
      },
      data: {
        password: await bcrypt.hash(newPassword, 10),
      },
    })
    return {
      message: 'Successfully Updated',
    }
  }

  public async sendForgotPasswordEmail(sendEmailDto: SendEmailDto) {
    try {
      const user = await this.findByEmail(sendEmailDto.email)
      if (!user) {
        throw new BadRequestException('User is not found')
      }
      const resetLink = await this.createForgotPasswordLink(user, '72h')
      await this.emailService.sendMail(
        sendEmailDto.email,
        'Request for password reset',
        { resetLink: resetLink, username: user.name || user.username },
        'forgot-password',
      )
      return {
        message: 'Email sent with password reset link',
      }
    } catch (err) {
      throw new BadRequestException(err.message)
    }
  }

  async createForgotPasswordLink(user: Users, expirationTime: string = '1h') {
    const secret = process.env.JWT_SECRET + user.password
    const payload = {
      email: user.email,
      id: user.id,
    }
    const token = await sign(payload, secret, { expiresIn: expirationTime })
    const role = await this.rolesService.findOne(user.roleId)
    let portal = process.env.WEB_PORTAL
    if (role.name !== 'User') {
      portal = process.env.ADMIN_PORTAL
    }
    return `${portal}/set-password/userId=${user.id}&token=${token}`
  }

  async isUsernameTaken(username: string) {
    const user = await this.findByUsername(username)
    if (user) {
      throw new BadRequestException(`Username is taken`)
    } else {
      return {
        message: 'Username is available',
      }
    }
  }

  async isDIDTaken(did: string) {
    return await this.didsService.isDIDTaken(did)
  }

  async getPlan(id: number) {
    const user = await this.prismaService.users.findUnique({
      where: {
        id,
      },
      include: {
        companies: {
          include: {
            stripeProducts: true,
          },
        },
        UsersDids: {
          include: {
            dids: true,
          },
        },
      },
    })

    if (!user) {
      throw new NotFoundException('User not found')
    }

    if (!user.companies.stripeProducts) {
      throw new NotFoundException('No subscription plan found')
    }

    if (user?.UsersDids.length > 0) {
      let dids = []
      for (let userDid of user.UsersDids) {
        dids.push(userDid.dids)
      }
      user['dids'] = dids
    }
    const stripeProducts = user.companies?.stripeProducts
    let plan = {
      subscriptionPlan: stripeProducts.stripeProductName,
      monthlyRate: stripeProducts.monthlyRate,
      inboundUnits: 'Unlimited',
      outboundUnits: stripeProducts.messageThreshold,
      overageCost: Number(stripeProducts.messageRate) * 100,
    }

    let currentMonthlyUnits = await this.currentMonthUnitsByUser(user)
    let usage = {
      currentUnits: currentMonthlyUnits,
      limit: stripeProducts.messageThreshold,
    }

    let overageUnits =
      currentMonthlyUnits > stripeProducts.messageThreshold
        ? currentMonthlyUnits - stripeProducts.messageThreshold
        : 0
    let overageCost = overageUnits * Number(stripeProducts.messageRate)
    let overage = {
      currentUnits: overageUnits,
      currentCost: overageCost,
    }

    let monthlyPlan = {
      plan,
      usage,
      overage,
      totalCost: Number(stripeProducts.monthlyRate) + overageCost,
    }

    return monthlyPlan
  }

  async currentMonthUnitsByUser(users: Users) {
    const userId = users.id
    const startOfMonth = new Date()
    startOfMonth.setUTCHours(0, 0, 0, 0)
    startOfMonth.setUTCMonth(startOfMonth.getUTCMonth(), 1)
    let didIds = null
    if ((users as any).dids?.length > 0) {
      didIds = (users as any).dids.map(did => did.id)
    }
    // Adjust for Toronto timezone (UTC-4)
    startOfMonth.setUTCHours(startOfMonth.getUTCHours() - 4)
    const usageCounts = await this.prismaService.messages.aggregate({
      _sum: {
        units: true,
      },
      where: {
        createdAt: {
          gte: startOfMonth,
        },
        userId,
        ...(didIds ? { didId: { in: didIds } } : {}),
        companyId: users.companyId,
      },
    })
    return usageCounts?._sum.units ?? 0
  }
}
