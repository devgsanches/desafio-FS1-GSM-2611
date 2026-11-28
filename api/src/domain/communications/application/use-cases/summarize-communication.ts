import { Injectable } from '@nestjs/common'
import { type Either, left, right } from '@/core/either'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { CommunicationsRepository } from '../repositories/communications-repository'
import { Summarizer } from '../summarizer/summarizer'
import { CommunicationNotFoundError } from './errors/communication-not-found-error'

interface SummarizeCommunicationInput {
	communicationId: UniqueEntityId
}

type SummarizeCommunicationOutput = Either<
	CommunicationNotFoundError,
	{
		summary: string
	}
>

@Injectable()
export class SummarizeCommunicationUseCase {
	constructor(
		private communicationsRepository: CommunicationsRepository,
		private summarizer: Summarizer,
	) {}

	async execute({
		communicationId,
	}: SummarizeCommunicationInput): Promise<SummarizeCommunicationOutput> {
		const communication =
			await this.communicationsRepository.findById(communicationId)

		if (!communication) {
			return left(new CommunicationNotFoundError(communicationId.toString()))
		}

		const summary = await this.summarizer.summarize(communication.text)

		return right({ summary })
	}
}
