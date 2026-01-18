import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateTemplateDto } from '../dto/create-template.dto'
import { UpdateTemplateDto } from '../dto/update-template.dto'
import { Templates } from '@prisma/client'
import { PaginationDto } from 'src/common'

@Injectable()
export class TemplatesRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    didId: number,
    createTemplateDto: CreateTemplateDto,
  ): Promise<Templates> {
    return await this.prisma.templates.create({
      data: {
        didId: didId,
        ...createTemplateDto,
      },
    })
  }

  public async findOne(id: number): Promise<Templates> {
    const result = await this.prisma.templates.findUnique({
      where: {
        id,
      },
    })
    return result
  }

  public async findByDidId(
    didId: number,
    paginationDto: PaginationDto,
  ): Promise<Templates[]> {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit
    let whereObj: any = {
      didId: {
        in: [didId],
      },
    }
    if (search) {
      whereObj = {
        contactId: {
          in: [didId],
        },
        OR: [
          {
            content: {
              contains: search,
            },
          },
        ],
      }
    }

    const templates = await this.prisma.templates.findMany({
      skip,
      take: limit,
      where: whereObj,
      orderBy: {
        updatedAt: 'desc',
      },
    })
    return templates
  }

  public async findCountByDidId(didId: number): Promise<number> {
    const templates = await this.prisma.templates.findMany({
      where: {
        didId,
      },
    })
    return templates.length
  }

  public async update(
    id: number,
    updateTemplateDto: UpdateTemplateDto,
  ): Promise<Templates> {
    return await this.prisma.templates.update({
      where: {
        id,
      },
      data: updateTemplateDto,
    })
  }

  public async remove(id: number): Promise<Templates> {
    return await this.prisma.templates.delete({
      where: {
        id,
      },
    })
  }

  public async getAllTitlesByDidId(didId: number) {
    const titles = await this.prisma.templates.findMany({
      select: {
        title: true,
      },
      where: {
        didId,
      },
    })
    return titles.map(t => t.title)
  }
}
