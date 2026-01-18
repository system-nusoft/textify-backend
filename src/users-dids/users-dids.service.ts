import { Injectable, NotFoundException } from '@nestjs/common'
import { CreateUsersDidsDto } from './dto/create-users-dids.dto'
import { UpdateUsersDidsDto } from './dto/update-users-dids.dto'
import { UsersDidsRepository } from './repositories/users-dids.repository'

@Injectable()
export class UsersDidsService {
  constructor(private readonly repository: UsersDidsRepository) {}

  public async create(createUsersDidsDto: CreateUsersDidsDto) {
    return await this.repository.create(createUsersDidsDto)
  }

  public findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number) {
    return await this.repository.findOne(id)
  }

  public async remove(id: number) {
    return await this.repository.remove(id)
  }

  public async findByUserId(userId: number) {
    await this.findIfUserExists(userId)
    const userDids = await this.repository.findByUserId(userId)
    const didsObj = []
    for (const userDid of userDids) {
      didsObj.push(userDid.dids)
    }
    return { dids: didsObj }
  }

  public async findByUserAndDidId(userId: number, didId: number) {
    await this.findIfUserExists(userId)
    await this.findIfDidExists(didId)
    const userDid = await this.repository.findByUserAndDidId(userId, didId)
    if (!userDid) {
      throw new NotFoundException(
        `DidId: ${didId} not found for userId: ${userId}`,
      )
    }
    return userDid.dids
  }

  public async findUserByDidNumber(number: string) {
    return await this.repository.findUserByDidNumber(number)
  }

  public async findIfUserExists(userId: number) {
    const user = await this.findUserByUserId(userId)
    if (!user) {
      throw new NotFoundException('Users are not found')
    }
  }

  public async findIfDidExists(didId: number) {
    const did = await this.findDidByDidId(didId)
    if (!did) {
      throw new NotFoundException('Did is not found')
    }
  }

  public async findUserByUserId(didId: number) {
    return await this.repository.findUserByUserId(didId)
  }

  public async findDidByDidId(didId: number) {
    return await this.repository.findDidByDidId(didId)
  }

  public async deleteDidsByUserId(userId: number) {
    await this.findIfUserExists(userId)
    const userDids = await this.repository.findDidIdsByUserId(userId)
    await this.repository.deleteDidsByIds(userDids)
  }

  public async findDidIdsByUserId(userId: number) {
    return await this.repository.findDidIdsByUserId(userId)
  }

  public async findUserIdsByDidId(didId: number) {
    return await this.repository.findUserIdsByDidId(didId)
  }

  public async removeUsersIdFromDidId(userId: number, didId: number) {
    const usersDid = await this.repository.removeUsersIdFromDidId(userId, didId)
    return await this.repository.deleteDidWithNoAssociations(didId)
  }
}
