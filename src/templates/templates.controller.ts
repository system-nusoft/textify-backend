import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CreateTemplateDto } from './dto/create-template.dto'
import { UpdateTemplateDto } from './dto/update-template.dto'
import { TemplatesService } from './templates.service'
import { PaginationDto } from 'src/common'
import { TemplateQueryDto } from './dto'
import { CONSTANTS } from '../app.constants'

@ApiBearerAuth()
@ApiTags('Templates')
@Controller(CONSTANTS.ENDPOINTS.USER)
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post('dids/:id/templates')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async create(
    @Param('id') id: string,
    @Body() createTemplateDto: CreateTemplateDto,
    @Query() templateQueryDto: TemplateQueryDto,
  ) {
    return await this.templatesService.create(+id, createTemplateDto, templateQueryDto)
  }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get('dids/:id/templates')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findByDid(
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.templatesService.findByDidId(+id, paginationDto)
  }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get('templates/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findOne(@Param('id') id: string) {
    const result = await this.templatesService.findOne(+id)
    return result
  }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('templates/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async update(
    @Param('id') id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
  ) {
    return await this.templatesService.update(+id, updateTemplateDto)
  }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('templates/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async remove(@Param('id') id: string) {
    return await this.templatesService.remove(+id)
  }
}
