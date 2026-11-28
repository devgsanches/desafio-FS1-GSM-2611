import {
	BadRequestException,
	Controller,
	Get,
	HttpCode,
	NotFoundException,
	Param,
	Query,
} from '@nestjs/common'
import { CaseNotFoundError } from '@/domain/communications/application/use-cases/errors/case-not-found-error'
import { GetCaseDetailsUseCase } from '@/domain/communications/application/use-cases/get-case-details'
import { GetCaseDetailsParamsDTO } from '@/infra/http/dtos/get-case-details-params.dto'
import { PaginationQueryDTO } from '@/infra/http/dtos/pagination-query.dto'
import { CasePresenter } from '../presenters/case-presenter'

@Controller({
	version: '1',
	path: 'processos',
})
export class GetCaseDetailsController {
	constructor(private getCaseDetails: GetCaseDetailsUseCase) {}

	@Get(':numero')
	@HttpCode(200)
	async handle(
		@Param() params: GetCaseDetailsParamsDTO,
		@Query() query: PaginationQueryDTO,
	) {
		const response = await this.getCaseDetails.execute({
			caseNumber: params.numero,
			page: query.page,
			pageSize: query.pageSize,
		})

		if (response.isLeft()) {
			const error = response.reason

			switch (error.constructor) {
				case CaseNotFoundError:
					throw new NotFoundException(error.message)
				default:
					throw new BadRequestException(error.message)
			}
		}

		return CasePresenter.toHTTPDetails(response.result)
	}
}
