import { Module } from '@nestjs/common'
import { CompaniesService } from './companies.service'
import { CompaniesController } from './companies.controller'
import { UsersModule } from '../users/users.module'
import { RolesModule } from '../roles/roles.module'

@Module({
  imports: [UsersModule, RolesModule],
  controllers: [CompaniesController],
  providers: [CompaniesService],
  exports: [CompaniesService],
})
export class CompaniesModule {}
