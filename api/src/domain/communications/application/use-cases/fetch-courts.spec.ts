import { makeCourt } from '@/test/factories/make-court'
import { InMemoryCourtsRepository } from '@/test/repositories/in-memory-courts-repository'
import { FetchCourtsUseCase } from './fetch-courts'

describe('FetchCourtsUseCase', () => {
	let inMemoryCourtsRepository: InMemoryCourtsRepository

	let sut: FetchCourtsUseCase

	beforeEach(() => {
		inMemoryCourtsRepository = new InMemoryCourtsRepository()

		sut = new FetchCourtsUseCase(inMemoryCourtsRepository) // system under test
	})

	it('should fetch all courts ordered by acronym', async () => {
		await inMemoryCourtsRepository.create(makeCourt({ acronym: 'TRF1' }))
		await inMemoryCourtsRepository.create(makeCourt({ acronym: 'TJMS' }))
		await inMemoryCourtsRepository.create(makeCourt({ acronym: 'TJSP' }))

		const response = await sut.execute()

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.courts.map((court) => court.acronym)).toEqual([
				'TJMS',
				'TJSP',
				'TRF1',
			])
		}
	})
})
