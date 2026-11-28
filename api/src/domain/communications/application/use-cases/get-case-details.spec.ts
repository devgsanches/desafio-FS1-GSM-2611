import { makeCase } from '@/test/factories/make-case'
import { makeCommunication } from '@/test/factories/make-communication'
import { makeCourt } from '@/test/factories/make-court'
import { InMemoryCasesRepository } from '@/test/repositories/in-memory-cases-repository'
import { InMemoryCommunicationsRepository } from '@/test/repositories/in-memory-communications-repository'
import { InMemoryCourtsRepository } from '@/test/repositories/in-memory-courts-repository'
import { CaseNumber } from '../../enterprise/entities/value-objects/case-number'
import { CaseNotFoundError } from './errors/case-not-found-error'
import { GetCaseDetailsUseCase } from './get-case-details'

describe('GetCaseDetailsUseCase', () => {
	let inMemoryCourtsRepository: InMemoryCourtsRepository
	let inMemoryCasesRepository: InMemoryCasesRepository
	let inMemoryCommunicationsRepository: InMemoryCommunicationsRepository

	let sut: GetCaseDetailsUseCase

	beforeEach(() => {
		inMemoryCourtsRepository = new InMemoryCourtsRepository()
		inMemoryCasesRepository = new InMemoryCasesRepository(
			inMemoryCourtsRepository,
		)
		inMemoryCommunicationsRepository = new InMemoryCommunicationsRepository(
			inMemoryCasesRepository,
			inMemoryCourtsRepository,
		)

		sut = new GetCaseDetailsUseCase(
			inMemoryCasesRepository,
			inMemoryCommunicationsRepository,
		) // system under test
	})

	it('should return the case with its court and communications', async () => {
		const court = makeCourt({ acronym: 'TJSP' })
		const lawsuit = makeCase({
			number: CaseNumber.create('54490243320218120119'),
			courtId: court.id,
		})

		await inMemoryCourtsRepository.create(court)
		await inMemoryCasesRepository.create(lawsuit)

		for (let i = 1; i <= 3; i++) {
			await inMemoryCommunicationsRepository.create(
				makeCommunication({ caseId: lawsuit.id }),
			)
		}
		await inMemoryCommunicationsRepository.create(
			makeCommunication({ caseId: lawsuit.id, becameFinal: true }),
		)

		const response = await sut.execute({
			caseNumber: '5449024-33.2021.8.12.0119',
		})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.details.case.id).toEqual(lawsuit.id)
			expect(response.result.details.court.acronym).toBe('TJSP')
			expect(response.result.becameFinal).toBe(true)
			expect(response.result.total).toBe(4)
			expect(response.result.communications).toHaveLength(4)
		}
	})

	it('should not flag the case as final when no communication became final', async () => {
		const court = makeCourt()
		const lawsuit = makeCase({ courtId: court.id })

		await inMemoryCourtsRepository.create(court)
		await inMemoryCasesRepository.create(lawsuit)
		await inMemoryCommunicationsRepository.create(
			makeCommunication({ caseId: lawsuit.id }),
		)

		const response = await sut.execute({ caseNumber: lawsuit.number.value })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.becameFinal).toBe(false)
		}
	})

	it('should paginate the case communications', async () => {
		const court = makeCourt()
		const lawsuit = makeCase({ courtId: court.id })

		await inMemoryCourtsRepository.create(court)
		await inMemoryCasesRepository.create(lawsuit)

		for (let i = 1; i <= 7; i++) {
			await inMemoryCommunicationsRepository.create(
				makeCommunication({ caseId: lawsuit.id }),
			)
		}

		const response = await sut.execute({
			caseNumber: lawsuit.number.value,
			page: 2,
			pageSize: 5,
		})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.communications).toHaveLength(2)
			expect(response.result.total).toBe(7)
		}
	})

	it('should not return a non-existent case', async () => {
		const response = await sut.execute({
			caseNumber: '00000000000000000000',
		})

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(CaseNotFoundError)
		}
	})
})
