import { BadRequestException, Controller, Get, HttpCode } from '@nestjs/common'
import { FetchCourtsUseCase } from '@/domain/communications/application/use-cases/fetch-courts'
import { CourtPresenter } from '../presenters/court-presenter'

@Controller({
	version: '1',
	path: 'tribunais',
})
export class FetchCourtsController {
	constructor(private fetchCourts: FetchCourtsUseCase) {}

	@Get()
	@HttpCode(200)
	async handle() {
		const response = await this.fetchCourts.execute()

		if (response.isLeft()) {
			throw new BadRequestException()
		}

		return CourtPresenter.toHTTPList(response.result.courts)
	}
}
