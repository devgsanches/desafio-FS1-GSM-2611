import { makeUser } from '@/test/factories/make-user'
import { InMemoryUsersRepository } from '@/test/repositories/in-memory-users-repository'
import { UserNotFoundError } from './errors/user-not-found-error'
import { GetUserProfileUseCase } from './get-user-profile'

describe('GetUserProfileUseCase', () => {
	let inMemoryUsersRepository: InMemoryUsersRepository

	let sut: GetUserProfileUseCase

	beforeEach(() => {
		inMemoryUsersRepository = new InMemoryUsersRepository()

		sut = new GetUserProfileUseCase(inMemoryUsersRepository) // system under test
	})

	it('should return the user profile', async () => {
		const user = makeUser({ name: 'Guilherme Sanches' })

		await inMemoryUsersRepository.create(user)

		const response = await sut.execute({ userId: user.id.toString() })

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.user.id).toEqual(user.id)
			expect(response.result.user.name).toBe('Guilherme Sanches')
		}
	})

	it('should not return a non-existent user', async () => {
		const response = await sut.execute({ userId: 'non-existent-id' })

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(UserNotFoundError)
		}
	})
})
