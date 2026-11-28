import { Injectable } from '@nestjs/common'
import { type Either, left, right } from '@/core/either'
import { CaseNumber } from '../../enterprise/entities/value-objects/case-number'
import { CommunicationDetails } from '../../enterprise/entities/value-objects/communication-details'
import { CommunicationsRepository } from '../repositories/communications-repository'
import { InvalidDateRangeError } from './errors/invalid-date-range-error'

export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 50

interface FetchCommunicationsInput {
	caseNumber?: string
	courtAcronym?: string
	startDate?: Date
	endDate?: Date
	page?: number
	pageSize?: number
}

type FetchCommunicationsOutput = Either<
	InvalidDateRangeError,
	{
		communications: CommunicationDetails[]
		page: number
		pageSize: number
		total: number
	}
>

@Injectable()
export class FetchCommunicationsUseCase {
	constructor(private communicationsRepository: CommunicationsRepository) {}

	async execute({
		caseNumber,
		courtAcronym,
		startDate,
		endDate,
		page = 1,
		pageSize = DEFAULT_PAGE_SIZE,
	}: FetchCommunicationsInput): Promise<FetchCommunicationsOutput> {
		if (startDate && endDate && startDate > endDate) {
			return left(new InvalidDateRangeError())
		}

		const { communications, total } =
			await this.communicationsRepository.findManyDetails({
				filters: {
					caseNumber: caseNumber
						? CaseNumber.createFromText(caseNumber)
						: undefined,
					courtAcronym: courtAcronym?.toUpperCase(),
					startDate,
					endDate,
				},
				pagination: {
					page,
					pageSize,
				},
			})

		return right({
			communications,
			page,
			pageSize,
			total,
		})
	}
}
