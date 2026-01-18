import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CreateUsersDidsDto } from './dto/create-users-dids.dto'
import { UsersDidsService } from './users-dids.service'

@ApiBearerAuth()
@ApiTags('User Dids')
@Controller('users-dids')
export class UsersDidsController {
  constructor(private readonly usersDidsService: UsersDidsService) {}

  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async create(@Body() createUsersDidsDto: CreateUsersDidsDto) {
    // Checking if user and did exists, if not then throw 404
    await this.usersDidsService.findIfUserExists(createUsersDidsDto.userId)
    await this.usersDidsService.findIfDidExists(createUsersDidsDto.didId)
    return await this.usersDidsService.create(createUsersDidsDto)
  }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findByUserId(@Req() request: Request) {
  //   const user = (request as any).user
  //   return { data: await this.usersDidsService.findByUserId(user.id) }
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findByDidAndUserId(@Req() request: Request, @Param('id') id: string) {
  //   const user = (request as any).user
  //   return {
  //     data: await this.usersDidsService.findByDidAndUserId(+id, user.id),
  //   }
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Patch(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async update(
  //   @Param('id') id: string,
  //   @Body() updateUsersDidsDto: UpdateUsersDidsDto,
  // ) {
  //   return await this.usersDidsService.update(+id, updateUsersDidsDto)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async remove(@Param('id') id: string) {
  //   return await this.usersDidsService.remove(+id)
  // }
}
