import { Injectable } from '@nestjs/common'
import { CourtsRepository } from '@/domain/communications/application/repositories/courts-repository'
import { Court } from '@/domain/communications/enterprise/entities/court'
import { PrismaCourtMapper } from '../mappers/prisma-court-mapper'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaCourtsRepository implements CourtsRepository {
	constructor(private readonly prisma: PrismaService) {}

	async findMany(): Promise<Court[]> {
		const courts = await this.prisma.court.findMany({
			orderBy: { acronym: 'asc' },
		})

		return courts.map(PrismaCourtMapper.toDomain)
	}
}
