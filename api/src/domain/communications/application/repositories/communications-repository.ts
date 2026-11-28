import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { Communication } from '../../enterprise/entities/communication'
import type { CaseNumber } from '../../enterprise/entities/value-objects/case-number'
import { CommunicationDetails } from '../../enterprise/entities/value-objects/communication-details'

export interface CommunicationsFilters {
	caseNumber?: CaseNumber
	courtAcronym?: string
	startDate?: Date
	endDate?: Date
}

export interface PaginationParams {
	page: number
	pageSize: number
}

export interface PaginatedCommunicationDetails {
	communications: CommunicationDetails[]
	total: number
}

export abstract class CommunicationsRepository {
	abstract findById(id: UniqueEntityId): Promise<Communication | null>
	abstract findManyDetails({
		filters,
		pagination,
	}: {
		filters: CommunicationsFilters
		pagination: PaginationParams
	}): Promise<PaginatedCommunicationDetails>
	abstract findManyDetailsByCaseId({
		caseId,
		pagination,
	}: {
		caseId: UniqueEntityId
		pagination: PaginationParams
	}): Promise<PaginatedCommunicationDetails>
	abstract hasFinalDecisionByCaseId(caseId: UniqueEntityId): Promise<boolean>
}
