import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { ExportReportDto } from '../dto/export-report.dto'
import { Prisma } from '@prisma/client'
import { SORT_BY } from '../enum/sort-by.enum'

@Injectable()
export class ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async getReportsByPagination(exportReportDto: ExportReportDto) {
    const { page, limit, search, startDate, endDate, downloadAs, sortBy } =
      exportReportDto
    const skip = (page - 1) * limit

    let query = `
    SELECT dids.id, dids.createdAt as date, dids.status, dids.did, 
    GROUP_CONCAT(DISTINCT(users.username)) as username, companies.name as company,
    COALESCE(SUM(CASE WHEN messages.userId IS NULL THEN messages.units ELSE 0 END), 0) as inBound,
    SUM(CASE WHEN messages.userId IS NOT NULL THEN messages.units ELSE 0 END) as outBound
    FROM dids
    JOIN companies ON companies.id = dids.companyId
    LEFT JOIN messages ON messages.didId = dids.id
    LEFT JOIN users ON users.id = messages.userId
    `

    if (search || startDate || endDate) {
      query += ` WHERE `
      let clauseApplied = false
      if (startDate) {
        query += `DATE(messages.createdAt) >= '${startDate}'`
        clauseApplied = true
      }
      if (endDate) {
        query += clauseApplied ? ` AND ` : ``
        query += `DATE(messages.createdAt) <= '${endDate}'`
        clauseApplied = true
      }
      if (search) {
        query += clauseApplied ? ` AND ` : ``
        query += `(dids.id LIKE '%${search}%' OR dids.status LIKE '%${search}%' 
        OR dids.did LIKE '%${search}%' OR users.username LIKE '%${search}%' 
        OR companies.name LIKE '%${search}%')`
      }
    }

    query += ` GROUP BY dids.id`
    if (sortBy) {
      const sortingBy = sortBy === SORT_BY.INBOUND ? 'inBound' : 'outBound'
      query += ` ORDER BY ${sortingBy} DESC`
    } else {
      query += ` ORDER BY dids.id`
    }
    if (!downloadAs) {
      query += ` LIMIT ${skip}, ${limit}`
    }

    return await this.prisma.$queryRaw(Prisma.raw(query))
  }

  public async getReportsCount(exportReportDto: ExportReportDto) {
    // return await this.prisma.$queryRaw`SELECT count(*) as totalCount FROM dids
    // join companies on companies.id = dids.companyId
    // join usersdids on usersdids.didId = dids.id
    // join users on users.id = usersdids.userId`

    const { search, startDate, endDate } = exportReportDto

    let query = `
    SELECT count(*) AS totalCount FROM dids
    JOIN companies ON companies.id = dids.companyId
    LEFT JOIN messages ON messages.didId = dids.id
    LEFT JOIN users ON users.id = messages.userId
    `

    if (search || startDate || endDate) {
      query += ` WHERE `
      let clauseApplied = false
      if (startDate) {
        query += `DATE(messages.createdAt) >= '${startDate}'`
        clauseApplied = true
      }
      if (endDate) {
        query += clauseApplied ? ` AND ` : ``
        query += `DATE(messages.createdAt) <= '${endDate}'`
        clauseApplied = true
      }
      if (search) {
        query += clauseApplied ? ` AND ` : ``
        query += `(dids.id LIKE '%${search}%' OR dids.status LIKE '%${search}%' 
        OR dids.did LIKE '%${search}%' OR users.username LIKE '%${search}%' 
        OR companies.name LIKE '%${search}%')`
      }
    }

    query += ` GROUP BY dids.id, users.username`
    return await this.prisma.$queryRaw(Prisma.raw(query))
  }

  public async getReportsByIdAndPagination(
    did: number,
    exportReportDto: ExportReportDto,
  ) {
    const { page, limit, search, startDate, endDate, downloadAs } =
      exportReportDto
    const skip = (page - 1) * limit

    let query = `
    SELECT users.username,
    (CASE WHEN messages.userId IS NULL THEN 'InBound' ELSE 'OutBound' END) as category,
    (CASE WHEN messages.userId IS NOT NULL THEN dids.did ELSE contacts.phoneNumber END) as sender,
    (CASE WHEN messages.userId IS NULL THEN dids.did ELSE contacts.phoneNumber END) as receiver,
    messages.units as usageCount,
    messages.updatedAt as timeStamp,
    companies.timeZone as timeZone
    FROM dids
    LEFT JOIN messages ON messages.didId = dids.id
    LEFT JOIN users ON users.id = messages.userId
    LEFT JOIN contacts ON contacts.id = messages.contactId
    LEFT JOIN companies ON companies.id = users.companyId
    WHERE dids.id = ${did}
    `

    if (search || startDate || endDate) {
      if (startDate) {
        query += ` AND DATE(messages.updatedAt) >= '${startDate}'`
      }
      if (endDate) {
        query += ` AND DATE(messages.updatedAt) <= '${endDate}'`
      }
      if (search) {
        query += ` AND (users.username LIKE '%${search}%' OR dids.did LIKE '%${search}%' 
        OR contacts.phoneNumber LIKE '%${search}%')`
      }
    }

    query += ` GROUP BY messages.id`
    query += ` ORDER BY messages.id DESC`
    if (!downloadAs) {
      query += ` LIMIT ${skip}, ${limit}`
    }

    return await this.prisma.$queryRaw(Prisma.raw(query))
  }

  public async getReportsCountById(
    did: number,
    exportReportDto: ExportReportDto,
  ) {
    const { search, startDate, endDate } = exportReportDto

    let query = `
    SELECT count(*) as totalCount
    FROM dids
    LEFT JOIN messages ON messages.didId = dids.id
    LEFT JOIN users ON users.id = messages.userId
    LEFT JOIN contacts ON contacts.id = messages.contactId
    WHERE dids.id = ${did}
    `

    if (search || startDate || endDate) {
      if (startDate) {
        query += ` AND DATE(messages.updatedAt) >= '${startDate}'`
      }
      if (endDate) {
        query += ` AND DATE(messages.updatedAt) <= '${endDate}'`
      }
      if (search) {
        query += ` AND (users.username LIKE '%${search}%' OR dids.did LIKE '%${search}%' 
        OR contacts.phoneNumber LIKE '%${search}%')`
      }
    }

    return await this.prisma.$queryRaw(Prisma.raw(query))
  }
}
