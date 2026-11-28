import { FakeHasher } from '@/test/cryptography/fake-hasher'
import { makeUser } from '@/test/factories/make-user'
import { InMemoryUsersRepository } from '@/test/repositories/in-memory-users-repository'
import { CreateAccountUseCase } from './create-account'
import { UserAlreadyExistsError } from './errors/user-already-exists-error'

describe('CreateAccountUseCase', () => {
	let inMemoryUsersRepository: InMemoryUsersRepository
	let fakeHasher: FakeHasher

	let sut: CreateAccountUseCase

	beforeEach(() => {
		inMemoryUsersRepository = new InMemoryUsersRepository()
		fakeHasher = new FakeHasher()

		sut = new CreateAccountUseCase(inMemoryUsersRepository, fakeHasher) // system under test
	})

	it('should be able to create an account (sign-up)', async () => {
		const response = await sut.execute({
			name: 'Guilherme Sanches',
			email: 'guilherme@example.com',
			password: '12345678',
		})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result.user.email).toBe('guilherme@example.com')
		}
		expect(inMemoryUsersRepository.items).toHaveLength(1)
	})

	it('should hash the user password', async () => {
		await sut.execute({
			name: 'Guilherme Sanches',
			email: 'guilherme@example.com',
			password: '12345678',
		})

		expect(inMemoryUsersRepository.items[0].password).toBe('12345678-hashed')
	})

	it('should not be able to create an account with an email already in use', async () => {
		await inMemoryUsersRepository.create(
			makeUser({ email: 'guilherme@example.com' }),
		)

		const response = await sut.execute({
			name: 'Guilherme Sanches',
			email: 'guilherme@example.com',
			password: '12345678',
		})

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(UserAlreadyExistsError)
		}
	})
})
