import {
	BadRequestException,
	Body,
	Controller,
	Post,
	UnauthorizedException,
} from '@nestjs/common'
import { AuthenticateUseCase } from '@/domain/communications/application/use-cases/authenticate'
import { WrongCredentialsError } from '@/domain/communications/application/use-cases/errors/wrong-credentials-error'
import { Public } from '@/infra/auth/public'
import { AuthenticateRequestDTO } from '@/infra/http/dtos/authenticate.dto'

@Controller({
	version: '1',
	path: 'auth/login',
})
@Public()
export class AuthenticateController {
	constructor(private authenticate: AuthenticateUseCase) {}

	@Post()
	async handle(@Body() body: AuthenticateRequestDTO) {
		const { email, password } = body

		const session = await this.authenticate.execute({
			email,
			password,
		})

		if (session.isLeft()) {
			const error = session.reason

			switch (error.constructor) {
				case WrongCredentialsError:
					throw new UnauthorizedException(error.message)
				default:
					throw new BadRequestException(error.message)
			}
		}

		const { accessToken } = session.result

		return {
			accessToken,
		}
	}
}
