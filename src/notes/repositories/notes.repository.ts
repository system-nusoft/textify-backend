import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import { CreateNoteDto } from '../dto/create-note.dto'
import { UpdateNoteDto } from '../dto/update-note.dto'
import { Notes } from '@prisma/client'
import { PaginationDto } from 'src/common'

@Injectable()
export class NotesRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    contactId: number,
    createNoteDto: CreateNoteDto,
  ): Promise<Notes> {
    return await this.prisma.notes.create({
      data: {
        contactId: contactId,
        ...createNoteDto
      },
    })
  }

  public async update(
    id: number,
    updateNoteDto: UpdateNoteDto,
  ): Promise<Notes> {
    return await this.prisma.notes.update({
      where: {
        id,
      },
      data: updateNoteDto,
    })
  }

  public async remove(id: number): Promise<Notes> {
    return await this.prisma.notes.delete({
      where: {
        id,
      },
    })
  }

  public async findByContactId(contactId: number, paginationDto: PaginationDto): Promise<Notes[]> {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit
    let whereObj: any = {
      contactId: {
        in: [contactId],
      },
    }
    if (search) {
      whereObj = {
        contactId: {
          in: [contactId],
        },
        OR: [
          {
            content: {
              contains: search
            },
          },
        ],
      }
    }

    const notes = await this.prisma.notes.findMany({
      skip,
      take: limit,
      where: whereObj,
      orderBy: {
        updatedAt: 'desc',
      },
    })
    return notes
  }

  public async findCountByContactId(contactId: number): Promise<number> {
    const notes = await this.prisma.notes.findMany({
      where: {
        contactId
      }
    })
    return notes.length
  }

  public async deleteNotesByContactIds(contactIds: number[]) {
    await this.prisma.notes.deleteMany({
      where: {
        contactId: {
          in: contactIds,
        },
      },
    })
  }

  // async findContactByNotesAndUserId(id: number, userId: number) {
  //   const note = await this.prisma.notes.findFirst({
  //     where: {
  //       id
  //     }
  //   })
  //   if (note) {
  //     return await this.prisma.contacts.findFirst({
  //       where: {
  //         userId,
  //         id: note.contactId
  //       },
  //     })
  //   } else {
  //     return note
  //   }
  // }

  async findContactByNotesIdAndDidIds(id: number, didIds: number[]) {
    const note = await this.prisma.notes.findFirst({
      where: {
        id
      }
    })
    if (note) {
      return await this.prisma.contacts.findFirst({
        where: {
          didId: {
            in: didIds,
          },
          id: note.contactId
        },
      })
    } else {
      return note
    }
  }
}
