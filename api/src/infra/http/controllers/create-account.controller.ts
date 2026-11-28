import {
	BadRequestException,
	Body,
	ConflictException,
	Controller,
	HttpCode,
	Post,
} from '@nestjs/common'
import { CreateAccountUseCase } from '@/domain/communications/application/use-cases/create-account'
import { UserAlreadyExistsError } from '@/domain/communications/application/use-cases/errors/user-already-exists-error'
import { Public } from '@/infra/auth/public'
import { CreateAccountRequestDTO } from '@/infra/http/dtos/create-account.dto'
import { UserPresenter } from '../presenters/user-presenter'

@Controller({
	version: '1',
	path: 'auth/register',
})
@Public()
export class CreateAccountController {
	constructor(private createAccount: CreateAccountUseCase) {}

	@Post()
	@HttpCode(201)
	async handle(@Body() body: CreateAccountRequestDTO) {
		const { name, email, password } = body

		const response = await this.createAccount.execute({
			name,
			email,
			password,
		})

		if (response.isLeft()) {
			throw this.toHttpError(response.reason)
		}

		return UserPresenter.toHTTP(response.result.user)
	}

	private toHttpError(error: Error) {
		switch (error.constructor) {
			case UserAlreadyExistsError:
				return new ConflictException(error.message)
			default:
				return new BadRequestException(error.message)
		}
	}
}
