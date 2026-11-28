import { Injectable } from '@nestjs/common'
import { type Either, left, right } from '@/core/either'
import { User } from '../../enterprise/entities/User'
import { HashGenerator } from '../cryptography/hash-generator'
import { UsersRepository } from '../repositories/users-repository'
import { UserAlreadyExistsError } from './errors/user-already-exists-error'

interface CreateAccountInput {
	name: string
	email: string
	password: string
}

type CreateAccountOutput = Either<
	UserAlreadyExistsError,
	{
		user: User
	}
>

@Injectable()
export class CreateAccountUseCase {
	constructor(
		private usersRepository: UsersRepository,
		private hashGenerator: HashGenerator,
	) {}

	async execute({
		name,
		email,
		password,
	}: CreateAccountInput): Promise<CreateAccountOutput> {
		const userWithSameEmail = await this.usersRepository.findByEmail(email)

		if (userWithSameEmail) {
			return left(new UserAlreadyExistsError(email))
		}

		const hashedPassword = await this.hashGenerator.hash(password)

		const user = User.create({
			name,
			email,
			password: hashedPassword,
		})

		await this.usersRepository.create(user)

		return right({ user })
	}
}
