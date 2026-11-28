import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import type {
	CommunicationsFilters,
	CommunicationsRepository,
	PaginationParams,
} from '@/domain/communications/application/repositories/communications-repository'
import type { Communication } from '@/domain/communications/enterprise/entities/communication'
import { CommunicationDetails } from '@/domain/communications/enterprise/entities/value-objects/communication-details'
import type { InMemoryCasesRepository } from './in-memory-cases-repository'
import type { InMemoryCourtsRepository } from './in-memory-courts-repository'

export class InMemoryCommunicationsRepository
	implements CommunicationsRepository
{
	public items: Communication[] = []

	constructor(
		private casesRepository: InMemoryCasesRepository,
		private courtsRepository: InMemoryCourtsRepository,
	) {}

	async create(communication: Communication) {
		this.items.push(communication)
	}

	async findById(id: UniqueEntityId) {
		return this.items.find((item) => item.id.equals(id)) ?? null
	}

	async findManyDetails({
		filters,
		pagination,
	}: {
		filters: CommunicationsFilters
		pagination: PaginationParams
	}) {
		const communications = this.items
			.map((communication) => this.toDetails(communication))
			.filter((details) =>
				filters.caseNumber
					? details.caseNumber === filters.caseNumber.value
					: true,
			)
			.filter((details) =>
				filters.courtAcronym
					? details.courtAcronym === filters.courtAcronym
					: true,
			)
			.filter(({ communication }) =>
				filters.startDate
					? communication.availabilityDate >= filters.startDate
					: true,
			)
			.filter(({ communication }) =>
				filters.endDate
					? communication.availabilityDate <= filters.endDate
					: true,
			)

		return this.paginate(communications, pagination)
	}

	async findManyDetailsByCaseId({
		caseId,
		pagination,
	}: {
		caseId: UniqueEntityId
		pagination: PaginationParams
	}) {
		const communications = this.items
			.filter((item) => item.caseId.equals(caseId))
			.map((communication) => this.toDetails(communication))

		return this.paginate(communications, pagination)
	}

	async hasFinalDecisionByCaseId(caseId: UniqueEntityId) {
		return this.items.some(
			(item) => item.caseId.equals(caseId) && item.becameFinal,
		)
	}

	private toDetails(communication: Communication) {
		const lawsuit = this.casesRepository.findById(communication.caseId)
		const court = lawsuit && this.courtsRepository.findById(lawsuit.courtId)

		if (!lawsuit || !court) {
			throw new Error(
				`Case or court does not exist for communication "${communication.id.toString()}".`,
			)
		}

		return CommunicationDetails.create({
			communication,
			caseNumber: lawsuit.number.value,
			formattedCaseNumber: lawsuit.formattedNumber,
			caseClassName: lawsuit.className,
			courtAcronym: court.acronym,
		})
	}

	private paginate(
		communications: CommunicationDetails[],
		pagination: PaginationParams,
	) {
		const sorted = communications.sort(
			(a, b) =>
				b.communication.availabilityDate.getTime() -
					a.communication.availabilityDate.getTime() ||
				Number(
					BigInt(b.communication.id.toValue()) -
						BigInt(a.communication.id.toValue()),
				),
		)

		const start = (pagination.page - 1) * pagination.pageSize

		return {
			communications: sorted.slice(start, start + pagination.pageSize),
			total: sorted.length,
		}
	}
}
