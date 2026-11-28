import {
	INestApplication,
	ValidationPipe,
	VersioningType,
} from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { hash } from 'bcryptjs'
import request from 'supertest'
import { AppModule } from '@/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'

describe('Authenticate (E2E)', () => {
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

		await prisma.user.create({
			data: {
				name: 'John Doe',
				email: 'johndoe@example.com',
				password: await hash('12345678', 8),
			},
		})
	})

	afterAll(async () => {
		await app.close()
	})

	test('[POST] /v1/auth/login', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'johndoe@example.com',
				password: '12345678',
			})

		expect(response.statusCode).toBe(201)
		expect(response.body).toEqual({
			accessToken: expect.any(String),
		})
	})

	test('[POST] /v1/auth/login with a wrong password', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'johndoe@example.com',
				password: 'wrong-password',
			})

		expect(response.statusCode).toBe(401)
	})

	test('[POST] /v1/auth/login with a non-existent email', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'unknown@example.com',
				password: '12345678',
			})

		expect(response.statusCode).toBe(401)
	})

	test('[POST] /v1/auth/login with an invalid body', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'not-an-email',
			})

		expect(response.statusCode).toBe(400)
	})
})
