import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { UpdateUserDto } from './dto/update-user.dto'
import { UsersService } from './users.service'
import { Request } from 'express'
import { UpdateSelfDto } from './dto/update-self.dto'
import { UpdatePasswordDto } from './dto/update-password.dto'
import { CreateDidDto } from '../dids/dto/create-did.dto'
import { JwtAuthGuard, RolesGuard } from '../auth/guards'
import { Roles } from '../auth/decorators'
import { ROLE } from '../roles/enum'
import { CONSTANTS } from '../app.constants'

@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Access denied' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller(CONSTANTS.ENDPOINTS.USER)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiTags('Users')
  @HttpCode(HttpStatus.OK)
  public async findOne(@Req() request: Request) {
    const user = (request as any).user
    return { data: await this.usersService.findOne(user.id) }
  }

  @Put()
  @ApiTags('Users')
  @Roles(ROLE.USER, ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async update(
    @Req() request: Request,
    @Body() updateSelfDto: UpdateSelfDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.usersService.update(user.id, updateSelfDto),
    }
  }

  @Post('/signout')
  @ApiTags('Users')
  @HttpCode(HttpStatus.OK)
  public async signout(@Req() request: Request) {
    const user = (request as any).user
    const application = request.headers?.application
    // If logout from web, don't remove device token
    if (!application || application !== 'web') {
      await this.usersService.removeDeviceToken(user.id)
    }
    return {
      data: {
        message: 'Signed out successfully',
      },
    }
  }

  @ApiTags('Users Portal')
  @Put(':id')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async updateUserById(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    await this.usersService.findOne(+id)
    return {
      data: await this.usersService.update(+id, updateUserDto),
    }
  }

  @Patch('/password/update')
  @ApiTags('Users')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN, ROLE.USER)
  @HttpCode(HttpStatus.OK)
  public async updateUserPasswordById(
    @Req() request: Request,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.usersService.updateUserPasswordById(
        user.id,
        updatePasswordDto,
      ),
    }
  }

  @ApiTags('Users Portal')
  @Delete(':id')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async remove(@Param('id') id: string) {
    await this.usersService.findOne(+id)
    return {
      data: await this.usersService.remove(+id),
    }
  }

  @ApiTags('Users Portal')
  @Post(':id/did')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async createDIDs(
    @Param('id') id: string,
    @Body() createDidDto: CreateDidDto,
  ) {
    return {
      data: await this.usersService.createDID(+id, createDidDto),
    }
  }

  @ApiTags('Users Portal')
  @Get('username-availability/:username')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async isUsernameTaken(@Param('username') username: string) {
    return {
      data: await this.usersService.isUsernameTaken(username),
    }
  }

  @ApiTags('Users Portal')
  @Get('did-availability/:did')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async isDTaken(@Param('did') did: string) {
    return {
      data: await this.usersService.isDIDTaken(did),
    }
  }

  @Get('plan')
  @ApiTags('Users')
  @Roles(ROLE.USER)
  @HttpCode(HttpStatus.OK)
  public async getPlan(@Req() request: Request) {
    const user = (request as any).user
    return {
      data: await this.usersService.getPlan(user.id)
    }
  }
}
