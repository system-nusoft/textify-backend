import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CONSTANTS } from '../app.constants'
import {
  UpdateAutoResponderDto,
  UpdateHolidaysDto,
  UpdateKeywordsDto,
  UpdateWorkingDaysDto
} from './dto'
import { AutoResponderService } from './auto-responder.service'

@ApiBearerAuth()
@ApiTags('AutoResponder')
@Controller(CONSTANTS.ENDPOINTS.USER)
export class AutoResponderController {
  constructor(private readonly autoResponderService: AutoResponderService) { }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('holidays' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async removeHoliday(@Param('id') id: string) {
    return {
      data: await this.autoResponderService.removeHoliday(+id),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('holidays' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateHoliday(
    @Param('id') id: string,
    @Body() updateHolidaysDto: UpdateHolidaysDto,
  ) {
    return {
      data: await this.autoResponderService.updateHoliday(+id, updateHolidaysDto),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('keywords' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async removeKeyword(@Param('id') id: string) {
    return {
      data: await this.autoResponderService.removeKeywords(+id),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('keywords' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateKeyword(
    @Param('id') id: string,
    @Body() updateKeywordsDto: UpdateKeywordsDto,
  ) {
    return {
      data: await this.autoResponderService.updateKeywords(+id, updateKeywordsDto),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('working-days' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async removeWorkingDaysAndHours(@Param('id') id: string) {
    return {
      data: await this.autoResponderService.removeWorkingDaysWithHours(+id),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('working-days' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateWorkingDaysAndHours(
    @Param('id') id: string,
    @Body() updateWorkingDaysDto: UpdateWorkingDaysDto
    ) {
    return {
      data: await this.autoResponderService.updateWorkingDaysByDid(+id, updateWorkingDaysDto),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('/dids/:id/auto-responder')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateAutoResponderFlag(
    @Param('id') id: string,
    @Body() updateAutoResponderDto: UpdateAutoResponderDto
    ) {
    return {
      data: await this.autoResponderService.updateAutoResponderFlagByDidId(+id, updateAutoResponderDto.autoResponder, updateAutoResponderDto.autoRespondOncePerContact)
    }
  }
}
