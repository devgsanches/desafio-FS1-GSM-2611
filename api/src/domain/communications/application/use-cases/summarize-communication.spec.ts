import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { makeCommunication } from '@/test/factories/make-communication'
import { InMemoryCasesRepository } from '@/test/repositories/in-memory-cases-repository'
import { InMemoryCommunicationsRepository } from '@/test/repositories/in-memory-communications-repository'
import { InMemoryCourtsRepository } from '@/test/repositories/in-memory-courts-repository'
import { FakeSummarizer } from '@/test/summarizer/fake-summarizer'
import { CommunicationNotFoundError } from './errors/communication-not-found-error'
import { SummarizeCommunicationUseCase } from './summarize-communication'

describe('SummarizeCommunicationUseCase', () => {
	let inMemoryCommunicationsRepository: InMemoryCommunicationsRepository

	let sut: SummarizeCommunicationUseCase

	beforeEach(() => {
		const inMemoryCourtsRepository = new InMemoryCourtsRepository()

		inMemoryCommunicationsRepository = new InMemoryCommunicationsRepository(
			new InMemoryCasesRepository(inMemoryCourtsRepository),
			inMemoryCourtsRepository,
		)

		sut = new SummarizeCommunicationUseCase(
			inMemoryCommunicationsRepository,
			new FakeSummarizer(),
		) // system under test
	})

	it('should summarize the communication text', async () => {
		const communication = makeCommunication({ text: 'Cite-se a parte ré.' })

		await inMemoryCommunicationsRepository.create(communication)

		const response = await sut.execute({ communicationId: communication.id })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.summary).toBe('summary: Cite-se a parte ré.')
		}
	})

	it('should not summarize a non-existent communication', async () => {
		const response = await sut.execute({
			communicationId: new UniqueEntityId('1'),
		})

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(CommunicationNotFoundError)
		}
	})
})
