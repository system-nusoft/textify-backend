import { Injectable } from '@nestjs/common'
import { MetaDto, PaginatedResponseDto } from '../common'
import { ReportsRepository } from './repositories/reports.repository'
import * as json2csv from 'json2csv'
import { DOWNLOAD_AS } from './enum/download-as.enum'
import { Response } from 'express'
import { ExportReportDto } from './dto/export-report.dto'
import { PdfService } from './pdf.service'
import { DidsService } from '../dids/dids.service'

@Injectable()
export class ReportsService {
  constructor(
    private readonly reportsRepository: ReportsRepository,
    private readonly pdfService: PdfService,
    private readonly didsService: DidsService,
  ) {}

  public async getReports(res: Response, exportReportDto: ExportReportDto) {
    const { page, limit, downloadAs } = exportReportDto

    const metaDto = new MetaDto()
    // Call for count
    const totalCount: any = await this.reportsRepository.getReportsCount(
      exportReportDto,
    )
    const reports: any = await this.reportsRepository.getReportsByPagination(
      exportReportDto,
    )
    if (downloadAs) {
      let csv = json2csv.parse(reports)
      //csv = csv.replaceAll('"', '')
      const filename = 'Textify_Report_' + Date.now()
      if (downloadAs === DOWNLOAD_AS.CSV) {
        // Set response headers for download
        res.setHeader(
          'Content-disposition',
          `attachment; filename=${filename}.csv`,
        )
        res.set('Content-Type', 'text/csv')
        // Send the CSV data as a response
        res.status(200).send(csv)
      } else {
        const pdfBytes = await this.pdfService.generatePdfFromCsv(csv)
        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader(
          'Content-Disposition',
          `attachment; filename=${filename}.pdf`,
        )
        res.status(200).send(Buffer.from(pdfBytes))
      }
    } else {
      metaDto.totalCount = totalCount ? totalCount.length : 0
      metaDto.count = reports.length
      metaDto.page = page
      metaDto.limit = limit
      metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
      return new PaginatedResponseDto(reports, metaDto)
    }
  }

  public async getReportsByDID(
    res: Response,
    didId: number,
    exportReportDto: ExportReportDto,
  ) {
    const didFound = await this.didsService.findOne(didId)
    const { page, limit, downloadAs } = exportReportDto

    const metaDto = new MetaDto()
    // Call for count
    const totalCount: any = await this.reportsRepository.getReportsCountById(
      didId,
      exportReportDto,
    )
    const reports: any =
      await this.reportsRepository.getReportsByIdAndPagination(
        didId,
        exportReportDto,
      )
    if (downloadAs) {
      let csv = json2csv.parse(reports)
      //csv = csv.replaceAll('"', '')
      const filename = `Textify_Report_${didFound.did}_` + Date.now()
      if (downloadAs === DOWNLOAD_AS.CSV) {
        // Set response headers for download
        res.setHeader(
          'Content-disposition',
          `attachment; filename=${filename}.csv`,
        )
        res.set('Content-Type', 'text/csv')
        // Send the CSV data as a response
        res.status(200).send(csv)
      } else {
        const pdfBytes = await this.pdfService.generatePdfFromCsv(csv)
        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader(
          'Content-Disposition',
          `attachment; filename=${filename}.pdf`,
        )
        res.status(200).send(Buffer.from(pdfBytes))
      }
    } else {
      metaDto.totalCount = totalCount ? Number(totalCount[0].totalCount) : 0
      metaDto.count = reports.length
      metaDto.page = page
      metaDto.limit = limit
      metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
      return new PaginatedResponseDto(reports, metaDto)
    }
  }
}
