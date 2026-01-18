import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  Res,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CONSTANTS } from '../app.constants'
import { ReportsService } from './reports.service'
import { Response } from 'express'
import { ExportReportDto } from './dto/export-report.dto'

@ApiBearerAuth()
@ApiTags('Reports')
@ApiForbiddenResponse({ description: 'Access denied' })
//@UseGuards(JwtAuthGuard)
@Controller(CONSTANTS.ENDPOINTS.REPORTS)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  public async getReports(
    @Res() res: Response,
    @Query() exportReportDto: ExportReportDto,
  ) {
    const reports = await this.reportsService.getReports(res, exportReportDto)
    const { downloadAs } = exportReportDto

    if (!downloadAs) {
      res.status(200).send({ data: reports })
    }
  }

  @Get('/:didId')
  @HttpCode(HttpStatus.OK)
  public async getReportsById(
    @Res() res: Response,
    @Param('didId') didId: string,
    @Query() exportReportDto: ExportReportDto,
  ) {
    const reports = await this.reportsService.getReportsByDID(
      res,
      +didId,
      exportReportDto,
    )
    const { downloadAs } = exportReportDto

    if (!downloadAs) {
      res.status(200).send({ data: reports })
    }
  }

  // @Get(':did')
  // //@UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async getReportsByDID(
  //   @Param('did') did: string,
  //   @Res() res: Response,
  //   @Query() exportReportDto: ExportReportDto,
  // ) {
  //   const reports = await this.reportsService.getReportsByDID(
  //     +did,
  //     res,
  //     exportReportDto,
  //   )
  //   const { downloadAs } = exportReportDto

  //   if (!downloadAs) {
  //     res.status(200).send({ data: reports })
  //   }
  // }
}
