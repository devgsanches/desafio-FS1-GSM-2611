import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { makeCase } from '@/test/factories/make-case'
import { makeCommunication } from '@/test/factories/make-communication'
import { makeCourt } from '@/test/factories/make-court'
import { InMemoryCasesRepository } from '@/test/repositories/in-memory-cases-repository'
import { InMemoryCommunicationsRepository } from '@/test/repositories/in-memory-communications-repository'
import { InMemoryCourtsRepository } from '@/test/repositories/in-memory-courts-repository'
import { CaseNumber } from '../../enterprise/entities/value-objects/case-number'
import { InvalidDateRangeError } from './errors/invalid-date-range-error'
import { FetchCommunicationsUseCase } from './fetch-communications'

describe('FetchCommunicationsUseCase', () => {
	let inMemoryCourtsRepository: InMemoryCourtsRepository
	let inMemoryCasesRepository: InMemoryCasesRepository
	let inMemoryCommunicationsRepository: InMemoryCommunicationsRepository

	let sut: FetchCommunicationsUseCase

	const tjsp = makeCourt({ acronym: 'TJSP' })
	const tjms = makeCourt({ acronym: 'TJMS' })
	const tjspCase = makeCase({
		number: CaseNumber.create('54490243320218120119'),
		courtId: tjsp.id,
	})
	const tjmsCase = makeCase({ courtId: tjms.id })

	beforeEach(async () => {
		inMemoryCourtsRepository = new InMemoryCourtsRepository()
		inMemoryCasesRepository = new InMemoryCasesRepository(
			inMemoryCourtsRepository,
		)
		inMemoryCommunicationsRepository = new InMemoryCommunicationsRepository(
			inMemoryCasesRepository,
			inMemoryCourtsRepository,
		)

		sut = new FetchCommunicationsUseCase(inMemoryCommunicationsRepository) // system under test

		await inMemoryCourtsRepository.create(tjsp)
		await inMemoryCourtsRepository.create(tjms)
		await inMemoryCasesRepository.create(tjspCase)
		await inMemoryCasesRepository.create(tjmsCase)
	})

	it('should fetch communications from the most recent to the oldest', async () => {
		const oldest = makeCommunication({
			caseId: tjspCase.id,
			availabilityDate: new Date('2025-06-01'),
		})
		const newest = makeCommunication({
			caseId: tjmsCase.id,
			availabilityDate: new Date('2025-06-20'),
		})
		const middle = makeCommunication({
			caseId: tjspCase.id,
			availabilityDate: new Date('2025-06-10'),
		})

		for (const communication of [oldest, newest, middle]) {
			await inMemoryCommunicationsRepository.create(communication)
		}

		const response = await sut.execute({})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(
				response.result.communications.map(({ communication }) =>
					communication.id.toString(),
				),
			).toEqual([
				newest.id.toString(),
				middle.id.toString(),
				oldest.id.toString(),
			])
		}
	})

	it('should use the highest id as tiebreaker for the same date', async () => {
		const date = new Date('2025-06-10')

		await inMemoryCommunicationsRepository.create(
			makeCommunication(
				{ caseId: tjspCase.id, availabilityDate: date },
				new UniqueEntityId('100'),
			),
		)
		await inMemoryCommunicationsRepository.create(
			makeCommunication(
				{ caseId: tjspCase.id, availabilityDate: date },
				new UniqueEntityId('200'),
			),
		)

		const response = await sut.execute({})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(
				response.result.communications.map(({ communication }) =>
					communication.id.toString(),
				),
			).toEqual(['200', '100'])
		}
	})

	it.each([
		['without mask', '54490243320218120119'],
		['with mask', '5449024-33.2021.8.12.0119'],
	])('should filter by case number %s', async (_, caseNumber) => {
		await inMemoryCommunicationsRepository.create(
			makeCommunication({ caseId: tjspCase.id }),
		)
		await inMemoryCommunicationsRepository.create(
			makeCommunication({ caseId: tjmsCase.id }),
		)

		const response = await sut.execute({ caseNumber })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.total).toBe(1)
			expect(response.result.communications[0].caseNumber).toBe(
				'54490243320218120119',
			)
		}
	})

	it('should filter by court acronym (case insensitive)', async () => {
		for (let i = 1; i <= 2; i++) {
			await inMemoryCommunicationsRepository.create(
				makeCommunication({ caseId: tjspCase.id }),
			)
		}
		await inMemoryCommunicationsRepository.create(
			makeCommunication({ caseId: tjmsCase.id }),
		)

		const response = await sut.execute({ courtAcronym: 'tjms' })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.total).toBe(1)
			expect(response.result.communications[0].courtAcronym).toBe('TJMS')
		}
	})

	it('should filter by an inclusive date range', async () => {
		for (const date of [
			'2025-05-31',
			'2025-06-01',
			'2025-06-15',
			'2025-06-30',
			'2025-07-01',
		]) {
			await inMemoryCommunicationsRepository.create(
				makeCommunication({
					caseId: tjspCase.id,
					availabilityDate: new Date(date),
				}),
			)
		}

		const response = await sut.execute({
			startDate: new Date('2025-06-01'),
			endDate: new Date('2025-06-30'),
		})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.total).toBe(3)
		}
	})

	it('should combine filters', async () => {
		await inMemoryCommunicationsRepository.create(
			makeCommunication({
				caseId: tjspCase.id,
				availabilityDate: new Date('2025-06-10'),
			}),
		)
		await inMemoryCommunicationsRepository.create(
			makeCommunication({
				caseId: tjspCase.id,
				availabilityDate: new Date('2025-08-10'),
			}),
		)
		await inMemoryCommunicationsRepository.create(
			makeCommunication({
				caseId: tjmsCase.id,
				availabilityDate: new Date('2025-06-10'),
			}),
		)

		const response = await sut.execute({
			courtAcronym: 'TJSP',
			startDate: new Date('2025-06-01'),
			endDate: new Date('2025-06-30'),
		})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.total).toBe(1)
		}
	})

	it('should paginate communications 10 per page by default', async () => {
		for (let i = 1; i <= 12; i++) {
			await inMemoryCommunicationsRepository.create(
				makeCommunication({ caseId: tjspCase.id }),
			)
		}

		const response = await sut.execute({ page: 2 })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result).toMatchObject({
				page: 2,
				pageSize: 10,
				total: 12,
			})
			expect(response.result.communications).toHaveLength(2)
		}
	})

	it('should accept a custom page size', async () => {
		for (let i = 1; i <= 12; i++) {
			await inMemoryCommunicationsRepository.create(
				makeCommunication({ caseId: tjspCase.id }),
			)
		}

		const response = await sut.execute({ pageSize: 5 })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.communications).toHaveLength(5)
			expect(response.result.pageSize).toBe(5)
		}
	})

	it('should not fetch communications when start date is after end date', async () => {
		const response = await sut.execute({
			startDate: new Date('2025-07-01'),
			endDate: new Date('2025-06-01'),
		})

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(InvalidDateRangeError)
		}
	})
})
