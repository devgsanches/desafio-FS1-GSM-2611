import {
	BadRequestException,
	Controller,
	Get,
	HttpCode,
	NotFoundException,
} from '@nestjs/common'
import { UserNotFoundError } from '@/domain/communications/application/use-cases/errors/user-not-found-error'
import { GetUserProfileUseCase } from '@/domain/communications/application/use-cases/get-user-profile'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { UserPayload } from '@/infra/auth/jwt.strategy'
import { UserPresenter } from '../presenters/user-presenter'

@Controller({
	version: '1',
	path: 'me',
})
export class GetUserProfileController {
	constructor(private getUserProfile: GetUserProfileUseCase) {}

	@Get()
	@HttpCode(200)
	async handle(@CurrentUser() currentUser: UserPayload) {
		const response = await this.getUserProfile.execute({
			userId: currentUser.id,
		})

		if (response.isLeft()) {
			const error = response.reason

			switch (error.constructor) {
				case UserNotFoundError:
					throw new NotFoundException(error.message)
				default:
					throw new BadRequestException(error.message)
			}
		}

		return {
			user: UserPresenter.toHTTP(response.result.user),
		}
	}
}
