import { Module } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { UsersDidsRepository } from './repositories/users-dids.repository'
import { UsersDidsController } from './users-dids.controller'
import { UsersDidsService } from './users-dids.service'

@Module({
  imports: [],
  controllers: [UsersDidsController],
  providers: [UsersDidsService, PrismaService, UsersDidsRepository],
  exports: [UsersDidsService],
})
export class UsersDidsModule {}
