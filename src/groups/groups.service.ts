import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Prisma } from '@prisma/client'
import { GroupsRepository } from './repositories'
import { UpdateGroupDto } from './dto'
import {
  CreateGroupsContactsDto,
  GroupsContactsService,
} from '../groups-contacts'
import {
  MetaDto,
  PaginatedResponseDto,
  PaginationAndUnreadDto,
  PaginationDto,
} from '../common'
import { WebSocketMessageDto, WebSocketsService } from '../websockets'

@Injectable()
export class GroupsService {
  private logger = new Logger(GroupsService.name)
  constructor(
    private readonly repository: GroupsRepository,
    private readonly groupsContactsService: GroupsContactsService,
    private prismaService: PrismaService,
    private webSocketsService: WebSocketsService,
  ) {
    prismaService.$on<any>('query', (event: Prisma.QueryEvent) => {
      console.log('Query: ' + event.query)
      console.log('Params:' + event.params)
      console.log('Duration: ' + event.duration + 'ms')
    })
  }

  async createGroup(userId: number, name: string) {
    return await this.repository.create(userId, name)
  }

  public async findAllGroupsByDidId(
    didId: number,
    paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    return await this.repository.findAllGroupsByDidId(
      didId,
      paginationAndUnreadDto,
    )
  }

  async findContactsByGroupId(groupId: number) {
    return await this.repository.findContactsByGroupId(groupId)
  }

  async addContactsToGroups(groupId: number, phoneNumber: string) {
    const groupContact = new CreateGroupsContactsDto()
    groupContact.groupId = groupId
    groupContact.phoneNumber = phoneNumber
    await this.groupsContactsService.create(groupContact)
  }

  async saveGroupAndDID(groupId: number, didId: number) {
    await this.repository.saveGroupAndDID(groupId, didId)
  }

  async findAllContactsByGroupAndDidId(
    didNumber: string,
    didId: number,
    groupId: number,
    paginationDto: PaginationDto,
  ) {
    const { limit } = paginationDto
    await this.findGroupByDidId(didId, groupId)
    const contacts = await this.repository.findAllContactsByGroupId(
      didNumber,
      didId,
      groupId,
      paginationDto,
    )

    const metaDto = new MetaDto()
    metaDto.totalCount = await this.repository.findAllContactsCountByGroupId(
      didNumber,
      groupId,
    )
    metaDto.count = contacts.length
    metaDto.page = paginationDto.page
    metaDto.limit = paginationDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    return new PaginatedResponseDto(contacts, metaDto)
  }

  async findGroupByDidId(didId: number, groupId: number) {
    const group = await this.repository.findGroupByDidId(didId, groupId)
    if (!group) {
      throw new NotFoundException(
        `Group ${groupId} not found against DID ${didId}`,
      )
    }
    return group
  }

  async updateGroupById(groupId: number, updateGroupDto: UpdateGroupDto) {
    return await this.repository.updateGroupById(groupId, updateGroupDto)
  }

  async findGroupsCountByDidId(didId: number) {
    return await this.repository.findGroupsCountByDidId(didId)
  }

  async skipExistingNumbers(groupId: number, phoneNumbers: string[]) {
    const savedNumbers = await this.repository.findContactsByGroupId(groupId)
    const saved = savedNumbers.map(num => num.phoneNumber)
    return phoneNumbers.filter(number => !saved.includes(number))
  }

  async deleteGroupContactById(
    groupId: number,
    phoneNumber: string,
    contactDID: number = null,
  ) {
    return await this.repository.deleteGroupContactById(
      groupId,
      phoneNumber,
      contactDID,
    )
  }

  public async findAllMessagesByGroupIds(
    userId: number,
    groupIds: number[],
    startDate?: string,
    endDate?: string,
  ) {
    let query = `SELECT g.name as 'Group Name', d.did as 'Sender', co.name as 'Company Name',
    CONCAT(u.username) as 'User Name', u.phoneNumber as 'User Phone',
    m.createdAt as "Date (UTC)", DATE_FORMAT(CONVERT_TZ(m.createdAt, 'UTC', 'America/Toronto'), '%Y-%m-%d %h:%i:%s %p') as "Date (EST)", m.content, m.units,
    (CASE WHEN m.userId IS NOT NULL THEN 'OUTBOUND' ELSE 'INBOUND' END) as status
    FROM messages m 
    LEFT JOIN dids d on m.didId = d.id
    LEFT JOIN ${process.env.DB_NAME}.groups g on m.groupId = g.id
    LEFT JOIN companies co on m.companyId = co.id
    LEFT JOIN users u on m.userId = u.id
    WHERE g.id IN (${groupIds.join(',')}) `
    if (startDate && endDate) {
      query =
        query +
        `AND DATE_FORMAT(CONVERT_TZ(m.createdAt, 'UTC', 'America/Toronto'), '%Y-%m-%d') BETWEEN '${startDate}' AND '${endDate}' `
    }
    query = query + `ORDER BY m.createdAt`
    const messages = await this.prismaService.$queryRaw(Prisma.raw(query))
    return messages
  }

  async sendWebSocketMessage(
    userId: number,
    didId: number,
    groupId: number,
    senderDid: number = null,
  ) {
    // Send response to web socket connected clients
    const webSocketMessageDto = new WebSocketMessageDto()
    webSocketMessageDto.userId = userId
    webSocketMessageDto.didId = didId
    webSocketMessageDto.groupId = groupId
    webSocketMessageDto.senderDid = senderDid
    this.webSocketsService.notifyMessage(webSocketMessageDto)
  }

  async deleteGroupById(id: number) {
    return await this.repository.deleteGroupById(id)
  }

  async findGroupContactById(id: number) {
    const contact = await this.groupsContactsService.findOne(id)
    if (!contact) {
      throw new NotFoundException('Contact not found')
    }
    return contact
  }

  async findDidsByGroupId(groupId: number) {
    return await this.repository.findDidsByGroupId(groupId)
  }

  async updateUnreadCountByGroupId(senderDID: number, groupId: number) {
    const groupDIDs = await this.findDidsByGroupId(groupId)
    // Map DIDs and remove sender's DID
    const dids = groupDIDs
      .map(group => (group.didId !== senderDID ? group.didId : null))
      .filter(did => did !== null)
    return await this.repository.updateUnreadCount(groupId, dids)
  }

  async fetchTotalUnreadMessagesByDid(didId: number) {
    return await this.repository.fetchTotalUnreadMessagesByDid(didId)
  }

  async markMessagesAsReadByDIDAndGroupId(groupId: number, didId: number) {
    return await this.repository.markMessagesAsReadByDIDAndGroupId(
      groupId,
      didId,
    )
  }
}
