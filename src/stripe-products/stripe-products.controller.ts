import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { StripeProductsService } from './stripe-products.service'
import { JwtAuthGuard, RolesGuard } from '../auth/guards'
import { Roles } from '../auth/decorators'
import { ROLE } from '../roles/enum'

@ApiBearerAuth()
@ApiTags('Stripe-products')
@Controller('stripe-products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StripeProductsController {
  constructor(private readonly stripeProductsService: StripeProductsService) {}

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post()
  // @HttpCode(HttpStatus.OK)
  // public async create(@Body() createStripeProductDto: CreateStripeProductDto) {
  //   return await this.stripeProductsService.create(createStripeProductDto)
  // }

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  // @Roles(
  //   ROLE.SUPERADMIN_FULL,
  //   ROLE.SUPERADMIN_LIMITED,
  //   ROLE.SUPERADMIN_UNITE,
  //   ROLE.ADMIN,
  // )
  public async findAll() {
    return {
      data: await this.stripeProductsService.findAll(),
    }
  }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findOne(@Param('id') id: string) {
  //   return await this.stripeProductsService.findOne(+id)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Patch(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async update(
  //   @Param('id') id: string,
  //   @Body() updateStripeProductDto: UpdateStripeProductDto,
  // ) {
  //   return await this.stripeProductsService.update(+id, updateStripeProductDto)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async remove(@Param('id') id: string) {
  //   return this.stripeProductsService.remove(+id)
  // }
}
