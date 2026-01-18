import { Module } from '@nestjs/common'
import { ReportsController } from './reports.controller'
import { ReportsService } from './reports.service'
import { ReportsRepository } from './repositories/reports.repository'
import { PdfService } from './pdf.service'
import { DidsModule } from '../dids/dids.module'

@Module({
  imports: [DidsModule],
  controllers: [ReportsController],
  providers: [ReportsService, ReportsRepository, PdfService],
  exports: [ReportsService],
})
export class ReportsModule {}
