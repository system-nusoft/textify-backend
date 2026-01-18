import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { SettingsService } from './settings.service'
import { Request } from 'express'
import { SettingDto } from './dto/setting.dto'
import { JwtAuthGuard, RolesGuard } from '../auth/guards'
import { Roles } from '../auth/decorators'
import { ROLE } from '../roles/enum'
import { CONSTANTS } from '../app.constants'

@ApiBearerAuth()
@ApiTags('Users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller(CONSTANTS.ENDPOINTS.USER)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get('/settings')
  @HttpCode(HttpStatus.OK)
  public async fetchSettingsByUser(@Req() request: Request) {
    const user = (request as any).user
    return {
      data: await this.settingsService.findByUser(user.id),
    }
  }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post('/settings')
  @Roles(ROLE.USER, ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async createUpdateSettingsByUser(
    @Req() request: Request,
    @Body() settingDto: SettingDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.settingsService.upsert(user.id, settingDto),
    }
  }
}
