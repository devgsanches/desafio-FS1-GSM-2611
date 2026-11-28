import { Injectable } from '@nestjs/common'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { UsersRepository } from '@/domain/communications/application/repositories/users-repository'
import { User } from '@/domain/communications/enterprise/entities/User'
// import { User } from '@/domain/communications/enterprise/entities/User'
// import { PrismaUserMapper } from '../mappers/prisma-user-mapper'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
	constructor(private readonly prisma: PrismaService) {}
	create(user: User): Promise<void> {
		throw new Error('Method not implemented.')
	}
	findById(id: UniqueEntityId): Promise<User | null> {
		throw new Error('Method not implemented.')
	}
	findByEmail(email: string): Promise<User | null> {
		throw new Error('Method not implemented.')
	}
}
