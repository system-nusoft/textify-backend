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
  Request,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CompaniesService } from './companies.service'
import { CreateCompanyDto } from './dto/create-company.dto'
import { CONSTANTS } from '../app.constants'
import { UpdateCompanyDto } from './dto/update-company.dto'
import { FilterPaginationDto } from './dto/filter-pagination.dto'
import { CreateUserDto } from '../users/dto/create-user.dto'
import { Roles } from '../auth/decorators'
import { ROLE } from '../roles/enum'
import { JwtAuthGuard, RolesGuard } from '../auth/guards'
import { BulkCompaniesDto } from './dto/bulk-companies.dto'

@ApiBearerAuth()
@ApiTags('Companies')
@ApiForbiddenResponse({ description: 'Access denied' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller(CONSTANTS.ENDPOINTS.COMPANY)
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  public async findAll(@Request() req, @Query() filterPaginationDto: FilterPaginationDto) {
    const user = req.user
    return {
      data: await this.companiesService.findAll(user, filterPaginationDto),
    }
  }

  @Post()
  @Roles(ROLE.SUPERADMIN_FULL)
  @HttpCode(HttpStatus.CREATED)
  public async create(@Body() createCompanyDto: CreateCompanyDto) {
    return {
      data: await this.companiesService.create(createCompanyDto),
    }
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  public async findOne(@Param('id') id: string, @Query() filterPaginationDto: FilterPaginationDto) {
    console.log('findOne: ', id)
    return { data: await this.companiesService.findOne(+id, filterPaginationDto) }
  }

  @Put(':id')
  @Roles(ROLE.SUPERADMIN_FULL)
  @HttpCode(HttpStatus.OK)
  public async update(
    @Param('id') id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return {
      data: await this.companiesService.update(+id, updateCompanyDto),
    }
  }

  @Delete(':id')
  @Roles(ROLE.SUPERADMIN_FULL)
  @HttpCode(HttpStatus.OK)
  public async remove(@Param('id') id: string) {
    return {
      data: await this.companiesService.remove(+id),
    }
  }

  @Get(':id/activity-history')
  @HttpCode(HttpStatus.OK)
  public async getActivityHistory(@Param('id') id: string) {
    console.log('getActivityHistory: ', id)
    return { data: await this.companiesService.getActivityHistory(+id) }
  }

  @Post(':id/users')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  public async createUsers(
    @Param('id') id: string,
    @Body() createUserDto: CreateUserDto,
  ) {
    console.log('createUsers')
    return {
      data: await this.companiesService.createUsers(+id, createUserDto),
    }
  }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('/bulk/delete')
  @Roles(ROLE.SUPERADMIN_FULL)
  @HttpCode(HttpStatus.OK)
  public async deleteBulkCompanies(
    @Body() bulkCompaniesDto: BulkCompaniesDto
  ) {
    return {
      data: await this.companiesService.removeBulkCompanies(bulkCompaniesDto.companyIds),
    }
  }
}
