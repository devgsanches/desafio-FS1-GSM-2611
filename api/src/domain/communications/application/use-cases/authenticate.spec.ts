import { FakeEncrypter } from '@/test/cryptography/fake-encrypter'
import { FakeHasher } from '@/test/cryptography/fake-hasher'
import { makeUser } from '@/test/factories/make-user'
import { InMemoryUsersRepository } from '@/test/repositories/in-memory-users-repository'
import { AuthenticateUseCase } from './authenticate'
import { WrongCredentialsError } from './errors/wrong-credentials-error'

describe('AuthenticateUseCase', () => {
	let inMemoryUsersRepository: InMemoryUsersRepository
	let fakeHasher: FakeHasher
	let fakeEncrypter: FakeEncrypter

	let sut: AuthenticateUseCase

	beforeEach(() => {
		inMemoryUsersRepository = new InMemoryUsersRepository()
		fakeHasher = new FakeHasher()
		fakeEncrypter = new FakeEncrypter()

		sut = new AuthenticateUseCase(
			inMemoryUsersRepository,
			fakeHasher,
			fakeEncrypter,
		) // system under test
	})

	it('should be able to authenticate (sign-in)', async () => {
		const user = makeUser({
			email: 'guilherme@example.com',
			password: await fakeHasher.hash('12345678'),
		})

		await inMemoryUsersRepository.create(user)

		const response = await sut.execute({
			email: 'guilherme@example.com',
			password: '12345678',
		})

		expect(response.isRight()).toBe(true)
		if (response.isRight()) {
			expect(response.result).toEqual({
				accessToken: JSON.stringify({ sub: user.id.toString() }),
			})
		}
	})

	it('should not authenticate with a non-existent email', async () => {
		const response = await sut.execute({
			email: 'unknown@example.com',
			password: '12345678',
		})

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(WrongCredentialsError)
		}
	})

	it('should not authenticate with a wrong password', async () => {
		await inMemoryUsersRepository.create(
			makeUser({
				email: 'guilherme@example.com',
				password: await fakeHasher.hash('12345678'),
			}),
		)

		const response = await sut.execute({
			email: 'guilherme@example.com',
			password: 'wrong-password',
		})

		expect(response.isLeft()).toBe(true)
		if (response.isLeft()) {
			expect(response.reason).toBeInstanceOf(WrongCredentialsError)
		}
	})
})
