import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { CreateNoteDto } from './dto/create-note.dto'
import { UpdateNoteDto } from './dto/update-note.dto'
import { NotesRepository } from './repositories/notes.repository'
import { MetaDto, PaginatedResponseDto, PaginationDto } from 'src/common'
import { UsersDidsService } from '../users-dids/users-dids.service'

@Injectable()
export class NotesService {
  constructor(
    private readonly repository: NotesRepository,
    private userDidsService: UsersDidsService,
  ) { }

  public async create(contactId: number, createNoteDto: CreateNoteDto) {
    try {
      return await this.repository.create(contactId, createNoteDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async update(id: number, updateNoteDto: UpdateNoteDto) {
    try {
      return await this.repository.update(id, updateNoteDto)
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

  public async findByContact(contactId: number, paginationDto: PaginationDto) {
    try {
      const { search, limit } = paginationDto
      const metaDto = new MetaDto()
      let notes = await this.repository.findByContactId(contactId, paginationDto)
      metaDto.totalCount = await this.repository.findCountByContactId(contactId)
      metaDto.count = notes.length
      metaDto.page = paginationDto.page
      metaDto.limit = paginationDto.limit
      metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
      return new PaginatedResponseDto(notes, metaDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async deleteNotesByContactIds(contactIds: number[]) {
    await this.repository.deleteNotesByContactIds(contactIds)
  }

  // public async findContactByNotesAndUserId(noteId: number, userId: number) {
  //   const contact = await this.repository.findContactByNotesAndUserId(noteId, userId)
  //   if (!contact) {
  //     throw new NotFoundException('Contact not found')
  //   }
  //   return contact
  // }

  public async findContactByNotesIdAndUsersDid(id: number, userId: number) {
    const dids = await this.userDidsService.findDidIdsByUserId(userId)
    const contact = await this.repository.findContactByNotesIdAndDidIds(id, dids)
    if (!contact) {
      throw new NotFoundException('Contact not found')
    }
    return contact
  }
}
