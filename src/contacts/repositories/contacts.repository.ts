import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateContactDto } from '../dto/create-contact.dto'
import { UpdateContactDto } from '../dto/update-contact.dto'
import { PaginationDto } from '../../common'
import { Contacts } from '@prisma/client'

@Injectable()
export class ContactsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    userId: number,
    companyId: number,
    didId: number,
    createContactDto: CreateContactDto,
  ): Promise<Contacts> {
    return await this.prisma.contacts.create({
      data: {
        userId,
        companyId,
        didId,
        ...createContactDto,
      },
    })
  }

  public async findAll(): Promise<Contacts[]> {
    return await this.prisma.contacts.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<Contacts> {
    return await this.prisma.contacts.findUnique({
      where: {
        id,
      },
    })
  }

  public async findByUser(userId: number): Promise<Contacts[]> {
    const contacts = await this.prisma.contacts.findMany({
      where: {
        userId,
      },
    })
    if (!contacts) {
      throw new NotFoundException('Contacts not found.')
    }
    return contacts
  }

  public async update(
    id: number,
    updateContactDto: UpdateContactDto,
  ): Promise<Contacts> {
    return await this.prisma.contacts.update({
      where: {
        id,
      },
      data: {
        ...updateContactDto,
      },
    })
  }

  public async remove(id: number): Promise<Contacts> {
    return await this.prisma.contacts.delete({
      where: {
        id,
      },
    })
  }

  // public async findAllContactsByUserAndDidId(
  //   userId: number,
  //   didId: number,
  //   paginationDto: PaginationDto,
  // ) {
  //   const { page, limit, search } = paginationDto
  //   const skip = (page - 1) * limit
  //   let whereObj: any = {
  //     userId,
  //     didId,
  //   }
  //   if (search) {
  //     whereObj = {
  //       userId,
  //       didId,
  //       OR: [
  //         {
  //           firstName: {
  //             contains: search,
  //           },
  //         },
  //         {
  //           lastName: {
  //             contains: search,
  //           },
  //         },
  //         {
  //           phoneNumber: {
  //             contains: search,
  //           },
  //         },
  //       ],
  //     }
  //   }
  //   return await this.prisma.contacts.findMany({
  //     skip,
  //     take: limit,
  //     where: whereObj,
  //     orderBy: [
  //       {
  //         firstName: 'asc',
  //       },
  //     ],
  //   })
  // }

  // public async findContactsCountByUserAndDidId(
  //   userId: number,
  //   didId: number,
  //   search: string,
  // ) {
  //   let whereObj: any = {
  //     userId,
  //     didId,
  //   }
  //   if (search) {
  //     whereObj = {
  //       userId,
  //       didId,
  //       OR: [
  //         {
  //           firstName: {
  //             contains: search,
  //           },
  //         },
  //         {
  //           lastName: {
  //             contains: search,
  //           },
  //         },
  //         {
  //           phoneNumber: {
  //             contains: search,
  //           },
  //         },
  //       ],
  //     }
  //   }
  //   return await this.prisma.contacts.count({
  //     where: whereObj,
  //   })
  // }

  public async findAllContactsByDidId(
    didId: number,
    paginationDto: PaginationDto,
  ) {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit
    let whereObj: any = {
      didId,
    }
    if (search) {
      const contactsConditions = this._getContactsSearchQuery(search)
      whereObj = {
        didId,
        OR: [
          ...contactsConditions,
          {
            phoneNumber: {
              contains: search,
            },
          },
          {
            companyName: {
              contains: search,
            },
          },
        ],
      }
    }
    return await this.prisma.contacts.findMany({
      skip,
      take: limit,
      where: whereObj,
      orderBy: [
        {
          lastName: 'asc',
        },
      ],
    })
  }

  public async findContactsCountByDidId(didId: number, search: string) {
    let whereObj: any = {
      didId,
    }
    if (search) {
      const contactsConditions = this._getContactsSearchQuery(search)
      whereObj = {
        didId,
        OR: [
          ...contactsConditions,
          {
            phoneNumber: {
              contains: search,
            },
          },
          {
            companyName: {
              contains: search,
            },
          },
        ],
      }
    }
    return await this.prisma.contacts.count({
      where: whereObj,
    })
  }

  // public async findContactByUserId(userId: number, id: number) {
  //   return await this.prisma.contacts.findFirst({
  //     where: {
  //       userId,
  //       id,
  //     },
  //   })
  // }

  public async findContactByUsersDids(didIds: number[], id: number) {
    return await this.prisma.contacts.findFirst({
      where: {
        didId: {
          in: didIds,
        },
        id,
      },
    })
  }

  // public async findContactByUserIdAndDidId(
  //   userId: number,
  //   didId: number,
  //   phoneNumber: string,
  // ) {
  //   return await this.prisma.contacts.findFirst({
  //     where: {
  //       phoneNumber,
  //       userId,
  //       didId,
  //     },
  //   })
  // }

  public async findContactByDidId(didId: number, phoneNumber: string) {
    return await this.prisma.contacts.findFirst({
      where: {
        phoneNumber,
        didId,
      },
    })
  }

  public async createMany(
    rows,
    userId: number,
    didId: number,
    companyId: number,
  ): Promise<any> {
    const dataToSave = rows.map(row => ({
      userId: userId,
      companyId: companyId,
      didId: didId,
      firstName: row.first_name,
      lastName: row.last_name,
      phoneNumber: row.number,
    }))

    // Query to find existing contacts with the same userId and didId
    const existingContacts = await this.prisma.contacts.findMany({
      where: {
        AND: [
          { didId: didId },
          { phoneNumber: { in: dataToSave.map(data => data.phoneNumber) } },
        ],
      },
    })
    // Filter out existing contacts by phoneNumber
    const existingPhoneNumbers = existingContacts.map(
      contact => contact.phoneNumber,
    )
    const filteredDataToSave = dataToSave.filter(
      data => !existingPhoneNumbers.includes(data.phoneNumber),
    )

    // Save only the data that doesn't already exist
    if (filteredDataToSave.length > 0) {
      await this.prisma.contacts.createMany({
        data: filteredDataToSave,
      })
    }

    return { message: 'Contacts saved successfully' }
  }

  async getContactsByDidId(didId: number) {
    return await this.prisma.contacts.findMany({
      where: {
        didId,
      },
    })
  }

  public async findContactByDidIdAndPhoneNumber(
    didId: number,
    phoneNumber: string[],
  ) {
    return await this.prisma.contacts.findMany({
      where: {
        didId,
        phoneNumber: {
          in: phoneNumber,
        },
      },
    })
  }

  // public async fetchContactsByUserIdAndDidIdForExport(
  //   userId: number,
  //   didId: number,
  // ): Promise<any[]> {
  //   const data = await this.prisma.contacts.findMany({
  //     where: {
  //       userId,
  //       didId,
  //     },
  //     select: {
  //       phoneNumber: true,
  //       firstName: true,
  //       lastName: true,
  //     },
  //   })

  //   const transformedData = data.map(
  //     ({ phoneNumber, firstName, lastName }) => ({
  //       number: phoneNumber,
  //       first_name: firstName,
  //       last_name: lastName,
  //     }),
  //   )

  //   return transformedData
  // }

  public async fetchContactsByDidIdForExport(didId: number): Promise<any[]> {
    const data = await this.prisma.contacts.findMany({
      where: {
        didId,
      },
      select: {
        phoneNumber: true,
        firstName: true,
        lastName: true,
      },
    })

    const transformedData = data.map(
      ({ phoneNumber, firstName, lastName }) => ({
        number: phoneNumber,
        first_name: firstName,
        last_name: lastName,
      }),
    )

    return transformedData
  }

  public async removeMultipleContacts(userId: number, ids: number[]) {
    return await this.prisma.contacts.deleteMany({
      where: {
        userId,
        id: {
          in: ids,
        },
      },
    })
  }

  // public async getContactsByUserId(userId: number, ids: number[]) {
  //   return await this.prisma.contacts.findMany({
  //     where: {
  //       userId,
  //       id: {
  //         in: ids,
  //       },
  //     },
  //   })
  // }

  public async getContactsByUsersDids(didIds: number[], ids: number[]) {
    return await this.prisma.contacts.findMany({
      where: {
        AND: {
          didId: {
            in: didIds,
          },
          id: {
            in: ids,
          },
        },
      },
    })
  }

  private _getContactsSearchQuery(search: string) {
    let contactsConditions = []
    const searchTerms = search.split(' ')

    if (searchTerms.length > 1) {
      // If the search has multiple terms, build conditions for first and last name combinations
      contactsConditions = searchTerms.map(term => ({
        OR: [
          { firstName: { contains: term } },
          { lastName: { contains: term } },
        ],
      }))
    } else {
      // If the search has a single term, search in both firstName and lastName
      contactsConditions = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
      ]
    }
    return contactsConditions
  }
}
