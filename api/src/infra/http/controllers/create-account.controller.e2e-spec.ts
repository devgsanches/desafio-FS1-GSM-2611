import {
	INestApplication,
	ValidationPipe,
	VersioningType,
} from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'

describe('Create account (E2E)', () => {
	let app: INestApplication
	let prisma: PrismaService

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({
			imports: [AppModule],
		}).compile()

		app = moduleRef.createNestApplication()

		app.enableVersioning({
			type: VersioningType.URI,
		})

		app.useGlobalPipes(
			new ValidationPipe({
				whitelist: true,
				forbidNonWhitelisted: true,
				transform: true,
			}),
		)

		prisma = moduleRef.get(PrismaService)

		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	test('[POST] /v1/auth/register', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/register')
			.send({
				name: 'John Doe',
				email: 'johndoe@example.com',
				password: '12345678',
			})

		expect(response.statusCode).toBe(201)
		expect(response.body).toEqual(
			expect.objectContaining({
				id: expect.any(String),
				name: 'John Doe',
				email: 'johndoe@example.com',
			}),
		)
		expect(response.body.password).toBeUndefined()

		const userOnDatabase = await prisma.user.findUnique({
			where: {
				email: 'johndoe@example.com',
			},
		})

		expect(userOnDatabase).toBeTruthy()
		expect(userOnDatabase?.password).not.toBe('12345678')
	})

	test('[POST] /v1/auth/register with an email already in use', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/register')
			.send({
				name: 'John Doe',
				email: 'johndoe@example.com',
				password: '12345678',
			})

		expect(response.statusCode).toBe(409)
	})

	test.each([
		['an invalid email', { name: 'John', email: 'john', password: '12345678' }],
		[
			'a short password',
			{ name: 'John', email: 'john@example.com', password: '1234567' },
		],
		['a missing name', { email: 'john@example.com', password: '12345678' }],
	])('[POST] /v1/auth/register with %s', async (_, body) => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/register')
			.send(body)

		expect(response.statusCode).toBe(400)
	})
})
