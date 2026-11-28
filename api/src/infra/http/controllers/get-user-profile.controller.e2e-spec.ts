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

describe('Get user profile (E2E)', () => {
	let app: INestApplication
	let prisma: PrismaService
	let accessToken: string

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
				name: 'Guilherme Sanches',
				email: 'get-user-profile@example.com',
				password: await hash('12345678', 8),
			},
		})

		const session = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'get-user-profile@example.com',
				password: '12345678',
			})

		accessToken = session.body.accessToken
	})

	afterAll(async () => {
		await app.close()
	})

	test('[GET] /v1/me', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/me')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(response.body.user).toEqual(
			expect.objectContaining({
				id: expect.any(String),
				name: 'Guilherme Sanches',
				email: 'get-user-profile@example.com',
			}),
		)
		expect(response.body.user).not.toHaveProperty('password')
	})

	test('[GET] /v1/me without token', async () => {
		const response = await request(app.getHttpServer()).get('/v1/me')

		expect(response.statusCode).toBe(401)
	})

	test('[GET] /v1/me with an invalid token', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/me')
			.set('Authorization', 'Bearer invalid-token')

		expect(response.statusCode).toBe(401)
	})
})
