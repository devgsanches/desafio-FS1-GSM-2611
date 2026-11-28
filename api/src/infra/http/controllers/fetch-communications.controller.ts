import {
	BadRequestException,
	Controller,
	Get,
	HttpCode,
	Query,
} from '@nestjs/common'
import { InvalidDateRangeError } from '@/domain/communications/application/use-cases/errors/invalid-date-range-error'
import { FetchCommunicationsUseCase } from '@/domain/communications/application/use-cases/fetch-communications'
import { FetchCommunicationsQueryDTO } from '@/infra/http/dtos/fetch-communications-query.dto'
import { CommunicationPresenter } from '../presenters/communication-presenter'

@Controller({
	version: '1',
	path: 'comunicacoes',
})
export class FetchCommunicationsController {
	constructor(private fetchCommunications: FetchCommunicationsUseCase) {}

	@Get()
	@HttpCode(200)
	async handle(@Query() query: FetchCommunicationsQueryDTO) {
		const response = await this.fetchCommunications.execute({
			caseNumber: query.numeroProcesso,
			courtAcronym: query.tribunal,
			startDate: query.dataInicio ? new Date(query.dataInicio) : undefined,
			endDate: query.dataFim ? new Date(query.dataFim) : undefined,
			page: query.page,
			pageSize: query.pageSize,
		})

		if (response.isLeft()) {
			const error = response.reason

			switch (error.constructor) {
				case InvalidDateRangeError:
					throw new BadRequestException(error.message)
				default:
					throw new BadRequestException(error.message)
			}
		}

		const { communications, page, pageSize, total } = response.result

		return CommunicationPresenter.toHTTPList(communications, {
			page,
			pageSize,
			total,
		})
	}
}
