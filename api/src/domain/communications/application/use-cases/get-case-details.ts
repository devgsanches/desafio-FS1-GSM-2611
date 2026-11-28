import { Injectable } from '@nestjs/common'
import { type Either, left, right } from '@/core/either'
import { CaseNumber } from '../../enterprise/entities/value-objects/case-number'
import { CaseWithCourt } from '../../enterprise/entities/value-objects/case-with-court'
import { CommunicationDetails } from '../../enterprise/entities/value-objects/communication-details'
import { CasesRepository } from '../repositories/cases-repository'
import { CommunicationsRepository } from '../repositories/communications-repository'
import { CaseNotFoundError } from './errors/case-not-found-error'
import { DEFAULT_PAGE_SIZE } from './fetch-communications'

interface GetCaseDetailsInput {
	caseNumber: string
	page?: number
	pageSize?: number
}

type GetCaseDetailsOutput = Either<
	CaseNotFoundError,
	{
		details: CaseWithCourt
		becameFinal: boolean
		communications: CommunicationDetails[]
		page: number
		pageSize: number
		total: number
	}
>

@Injectable()
export class GetCaseDetailsUseCase {
	constructor(
		private casesRepository: CasesRepository,
		private communicationsRepository: CommunicationsRepository,
	) {}

	async execute({
		caseNumber,
		page = 1,
		pageSize = DEFAULT_PAGE_SIZE,
	}: GetCaseDetailsInput): Promise<GetCaseDetailsOutput> {
		const details = await this.casesRepository.findWithCourtByNumber(
			CaseNumber.createFromText(caseNumber),
		)

		if (!details) {
			return left(new CaseNotFoundError(caseNumber))
		}

		const [{ communications, total }, becameFinal] = await Promise.all([
			this.communicationsRepository.findManyDetailsByCaseId({
				caseId: details.case.id,
				pagination: { page, pageSize },
			}),
			this.communicationsRepository.hasFinalDecisionByCaseId(details.case.id),
		])

		return right({
			details,
			becameFinal,
			communications,
			page,
			pageSize,
			total,
		})
	}
}
