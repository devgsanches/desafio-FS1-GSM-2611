import {
	BadRequestException,
	Controller,
	HttpCode,
	NotFoundException,
	Param,
	ParseIntPipe,
	Post,
} from '@nestjs/common'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { CommunicationNotFoundError } from '@/domain/communications/application/use-cases/errors/communication-not-found-error'
import { SummarizeCommunicationUseCase } from '@/domain/communications/application/use-cases/summarize-communication'

@Controller({
	version: '1',
	path: 'comunicacoes',
})
export class SummarizeCommunicationController {
	constructor(private summarizeCommunication: SummarizeCommunicationUseCase) {}

	@Post(':id/resumo')
	@HttpCode(200)
	async handle(@Param('id', ParseIntPipe) id: number) {
		const response = await this.summarizeCommunication.execute({
			communicationId: new UniqueEntityId(id.toString()),
		})

		if (response.isLeft()) {
			const error = response.reason

			switch (error.constructor) {
				case CommunicationNotFoundError:
					throw new NotFoundException(error.message)
				default:
					throw new BadRequestException(error.message)
			}
		}

		return {
			summary: response.result.summary,
		}
	}
}
