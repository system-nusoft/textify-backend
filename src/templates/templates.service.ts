import { BadRequestException, Injectable } from '@nestjs/common'
import { CreateTemplateDto } from './dto/create-template.dto'
import { UpdateTemplateDto } from './dto/update-template.dto'
import { TemplatesRepository } from './repositories/templates.repository'
import { Templates } from '@prisma/client'
import { MetaDto, PaginatedResponseDto, PaginationDto } from 'src/common'
import { TemplateQueryDto } from './dto'

@Injectable()
export class TemplatesService {
  constructor(private readonly repository: TemplatesRepository) {}

  public async create(
    didId: number,
    createTemplateDto: CreateTemplateDto,
    templateQueryDto: TemplateQueryDto,
  ) {
    try {
      const { clone } = templateQueryDto
      if (clone && clone === 'true') {
        const { title } = createTemplateDto
        const existingTitles = await this.repository.getAllTitlesByDidId(didId)
        const newTitle = await this._generateTemplateTitle(
          title,
          existingTitles,
        )
        createTemplateDto.title = newTitle
      }

      return await this.repository.create(didId, createTemplateDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async findOne(id: number) {
    try {
      return await this.repository.findOne(id)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async findByDidId(didId: number, paginationDto: PaginationDto) {
    try {
      const { search, limit } = paginationDto
      const metaDto = new MetaDto()
      let templates = await this.repository.findByDidId(didId, paginationDto)
      metaDto.totalCount = await this.repository.findCountByDidId(didId)
      metaDto.count = templates.length
      metaDto.page = paginationDto.page
      metaDto.limit = paginationDto.limit
      metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
      return new PaginatedResponseDto(templates, metaDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async update(id: number, updateTemplateDto: UpdateTemplateDto) {
    try {
      return await this.repository.update(id, updateTemplateDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async remove(id: number) {
    try {
      return await this.repository.remove(id)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  private async _generateTemplateTitle(title, existingTitles) {
    let newTitle = title
    let copyCount = 0
    if (title.includes(' (copy')) {
      title = title.split(' (copy')[0]
    }

    while (existingTitles.includes(newTitle)) {
      copyCount++
      newTitle = `${title} (copy${copyCount === 1 ? '' : ' ' + copyCount})`
    }

    return newTitle
  }
}
