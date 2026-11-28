import { Prisma } from '@generated/prisma/client'
import { Injectable } from '@nestjs/common'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import {
	CommunicationsFilters,
	CommunicationsRepository,
	PaginatedCommunicationDetails,
	PaginationParams,
} from '@/domain/communications/application/repositories/communications-repository'
import { Communication } from '@/domain/communications/enterprise/entities/communication'
import {
	communicationDetailsInclude,
	PrismaCommunicationDetailsMapper,
} from '../mappers/prisma-communication-details-mapper'
import {
	communicationInclude,
	PrismaCommunicationMapper,
} from '../mappers/prisma-communication-mapper'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaCommunicationsRepository
	implements CommunicationsRepository
{
	constructor(private readonly prisma: PrismaService) {}

	async findById(id: UniqueEntityId): Promise<Communication | null> {
		const communication = await this.prisma.communication.findUnique({
			where: {
				id: BigInt(id.toValue()),
			},
			include: communicationInclude,
		})

		if (!communication) {
			return null
		}

		return PrismaCommunicationMapper.toDomain(communication)
	}

	async findManyDetails({
		filters,
		pagination,
	}: {
		filters: CommunicationsFilters
		pagination: PaginationParams
	}): Promise<PaginatedCommunicationDetails> {
		const caseWhere: Prisma.CaseWhereInput = {}

		if (filters.caseNumber) {
			caseWhere.number = filters.caseNumber.value
		}

		if (filters.courtAcronym) {
			caseWhere.court = { acronym: filters.courtAcronym }
		}

		const where: Prisma.CommunicationWhereInput = {
			case: caseWhere,
		}

		if (filters.startDate || filters.endDate) {
			where.availabilityDate = {
				gte: filters.startDate,
				lte: filters.endDate,
			}
		}

		return this.findManyDetailsWhere(where, pagination)
	}

	async findManyDetailsByCaseId({
		caseId,
		pagination,
	}: {
		caseId: UniqueEntityId
		pagination: PaginationParams
	}): Promise<PaginatedCommunicationDetails> {
		return this.findManyDetailsWhere({ caseId: caseId.toValue() }, pagination)
	}

	async hasFinalDecisionByCaseId(caseId: UniqueEntityId): Promise<boolean> {
		const communication = await this.prisma.communication.findFirst({
			where: {
				caseId: caseId.toValue(),
				becameFinal: true,
			},
			select: { id: true },
		})

		return !!communication
	}

	private async findManyDetailsWhere(
		where: Prisma.CommunicationWhereInput,
		pagination: PaginationParams,
	): Promise<PaginatedCommunicationDetails> {
		const [communications, total] = await this.prisma.$transaction([
			this.prisma.communication.findMany({
				where,
				include: communicationDetailsInclude,
				orderBy: [{ availabilityDate: 'desc' }, { id: 'desc' }],
				skip: (pagination.page - 1) * pagination.pageSize,
				take: pagination.pageSize,
			}),
			this.prisma.communication.count({ where }),
		])

		return {
			communications: communications.map(
				PrismaCommunicationDetailsMapper.toDomain,
			),
			total,
		}
	}
}
