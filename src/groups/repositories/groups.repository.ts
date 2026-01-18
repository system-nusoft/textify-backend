import { Injectable } from '@nestjs/common'
import { PaginationAndUnreadDto, PaginationDto } from '../../common'
import { Groups, GroupsDids, Prisma } from '@prisma/client'
import { PrismaService } from '../../prisma'
import { UpdateGroupDto } from '../dto'

@Injectable()
export class GroupsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, name: string): Promise<Groups> {
    return this.prisma.groups.create({
      data: {
        name,
        createdBy: userId,
      },
    })
  }

  public async findAllGroupsByDidId(
    didId: number,
    paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    const { page, limit, search, unread } = paginationAndUnreadDto
    let unreadFlag = false
    if (unread && unread === 'true') {
      unreadFlag = true
    }
    const skip = (page - 1) * limit
    let whereObj: any = {
      GroupsDids: {
        some: {
          didId,
          deletedAt: null,
        },
      },
    }
    let selectObj: any = {
      id: true,
      name: true,
      createdBy: true,
      GroupsDids: {
        select: {
          unreadCount: true,
        },
        where: {
          didId,
          deletedAt: null,
        },
      },
      Messages: {
        orderBy: {
          createdAt: 'desc',
        },
        distinct: ['groupId'],
        include: {
          did: true,
          users: {
            select: {
              username: true,
            },
          },
        },
      },
    }
    if (search) {
      whereObj = {
        GroupsDids: {
          some: {
            didId,
            deletedAt: null,
          },
        },
        OR: [
          {
            name: {
              contains: search,
            },
          },
          {
            Messages: {
              some: {
                content: {
                  contains: search,
                },
              },
            },
          },
        ],
      }
    }

    if (unreadFlag) {
      whereObj.GroupsDids = {
        some: {
          didId,
          deletedAt: null,
          unreadCount: {
            gt: 0,
          },
        },
      }
    }
    return await this.prisma.groups.findMany({
      skip,
      take: limit,
      where: whereObj,
      select: selectObj,
      orderBy: {
        updatedAt: 'desc',
      },
    })
  }

  public async findGroupsCountByDidId(didId: number) {
    // let whereObj: any = {
    //   didId,
    // }
    // if (search) {
    //   whereObj = {
    //     didId,
    //     OR: [
    //       {
    //         firstName: {
    //           contains: search,
    //         },
    //       },
    //       {
    //         lastName: {
    //           contains: search,
    //         },
    //       },
    //       {
    //         phoneNumber: {
    //           contains: search,
    //         },
    //       },
    //     ],
    //   }
    // }
    return this.prisma.groupsDids.count({
      where: {
        didId,
      },
    })
  }

  public async findContactsByGroupId(groupId: number) {
    return await this.prisma.groupsContacts.findMany({
      select: {
        phoneNumber: true,
      },
      where: {
        groupId,
      },
    })
  }

  async saveGroupAndDID(groupId: number, didId: number): Promise<GroupsDids> {
    return this.prisma.groupsDids.create({
      data: {
        groupId,
        didId,
      },
    })
  }

  async findGroupByDidId(didId: number, groupId: number) {
    return this.prisma.groupsDids.findFirst({
      where: {
        groupId,
        didId,
      },
      include: {
        groups: true,
      },
    })
  }

  async findAllContactsByGroupId(
    didNumber: string,
    didId: number,
    groupId: number,
    paginationDto: PaginationDto,
  ) {
    const { page, limit } = paginationDto
    const skip = (page - 1) * limit
    const groupContacts = await this.prisma.groupsContacts.findMany({
      skip,
      take: limit,
      // select: {
      //   phoneNumber: true,
      // },
      where: {
        groupId,
        NOT: {
          phoneNumber: didNumber,
        },
      },
      orderBy: {
        id: 'desc',
      },
    })

    // Get unique phone numbers from groupContacts
    const phoneNumbers = [
      ...new Set(groupContacts.map(data => data.phoneNumber)),
    ]

    const contacts = await this.prisma.contacts.findMany({
      where: {
        didId,
        phoneNumber: {
          in: phoneNumbers,
        },
      },
    })

    // Update groupContacts with firstName and lastName if found in contacts
    for (let groupContact of groupContacts) {
      const contact = contacts.find(
        c => c.phoneNumber === groupContact.phoneNumber,
      )
      if (contact) {
        groupContact['firstName'] = contact.firstName
        groupContact['lastName'] = contact.lastName
      }
    }
    return groupContacts
  }

  async findAllContactsCountByGroupId(didNumber: string, groupId: number) {
    return await this.prisma.groupsContacts.count({
      where: {
        groupId,
        NOT: {
          phoneNumber: didNumber,
        },
      },
    })
  }

  async updateGroupById(id: number, updateGroupDto: UpdateGroupDto) {
    const { name } = updateGroupDto
    return await this.prisma.groups.update({
      data: {
        name,
      },
      where: {
        id,
      },
    })
  }

  async deleteGroupContactById(
    groupId: number,
    phoneNumber: string,
    contactDID: number,
  ) {
    if (contactDID) {
      await this.prisma.groupsDids.deleteMany({
        where: {
          groupId,
          didId: contactDID,
        },
      })
    }
    return await this.prisma.groupsContacts.deleteMany({
      where: {
        groupId,
        phoneNumber,
      },
    })
  }

  async deleteGroupById(id: number) {
    return await this.prisma.groups.delete({
      where: {
        id,
      },
    })
  }

  async findDidsByGroupId(groupId: number) {
    return this.prisma.groupsDids.findMany({
      where: {
        groupId,
      },
      select: {
        didId: true,
      },
    })
  }

  async updateUnreadCount(groupId: number, dids: number[]) {
    return await this.prisma.groupsDids.updateMany({
      where: {
        groupId,
        didId: {
          in: dids,
        },
      },
      data: {
        unreadCount: {
          increment: 1,
        },
      },
    })
  }

  async fetchTotalUnreadMessagesByDid(didId: number) {
    const sum = await this.prisma.groupsDids.aggregate({
      _sum: {
        unreadCount: true,
      },
      where: {
        didId,
        deletedAt: null,
        unreadCount: {
          gt: 0,
        },
      },
    })
    return sum._sum.unreadCount || 0
  }

  async markMessagesAsReadByDIDAndGroupId(groupId: number, didId: number) {
    return await this.prisma.groupsDids.updateMany({
      where: {
        groupId,
        didId,
      },
      data: {
        unreadCount: 0,
      },
    })
  }
}
