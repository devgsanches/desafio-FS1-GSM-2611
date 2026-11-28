import { Injectable } from '@nestjs/common'
import { type Either, left, right } from '@/core/either'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { User } from '../../enterprise/entities/User'
import { UsersRepository } from '../repositories/users-repository'
import { UserNotFoundError } from './errors/user-not-found-error'

interface GetUserProfileInput {
	userId: string
}

type GetUserProfileOutput = Either<
	UserNotFoundError,
	{
		user: User
	}
>

@Injectable()
export class GetUserProfileUseCase {
	constructor(private usersRepository: UsersRepository) {}

	async execute({
		userId,
	}: GetUserProfileInput): Promise<GetUserProfileOutput> {
		const user = await this.usersRepository.findById(new UniqueEntityId(userId))

		if (!user) {
			return left(new UserNotFoundError(userId))
		}

		return right({ user })
	}
}
