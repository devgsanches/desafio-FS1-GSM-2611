import { Injectable } from '@nestjs/common'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { UsersRepository } from '@/domain/communications/application/repositories/users-repository'
import { User } from '@/domain/communications/enterprise/entities/User'
import { PrismaUserMapper } from '../mappers/prisma-user-mapper'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
	constructor(private readonly prisma: PrismaService) {}

	async create(user: User): Promise<void> {
		const userPrisma = PrismaUserMapper.toPrisma(user)

		await this.prisma.user.create({
			data: {
				...userPrisma,
			},
		})
	}

	async findById(id: UniqueEntityId): Promise<User | null> {
		const user = await this.prisma.user.findUnique({
			where: {
				id: id.toString(),
			},
		})

		if (!user) {
			return null
		}

		return PrismaUserMapper.toDomain(user)
	}

	async findByEmail(email: string): Promise<User | null> {
		const user = await this.prisma.user.findUnique({
			where: {
				email,
			},
		})

		if (!user) {
			return null
		}

		return PrismaUserMapper.toDomain(user)
	}
}
