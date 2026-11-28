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

describe('Fetch courts (E2E)', () => {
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
				name: 'John Doe',
				email: 'fetch-courts@example.com',
				password: await hash('12345678', 8),
			},
		})

		await prisma.court.createMany({
			data: [
				{ acronym: 'TRF1', name: 'Tribunal Regional Federal da 1ª Região' },
				{ acronym: 'TJSP', name: 'Tribunal de Justiça de São Paulo' },
				{ acronym: 'TJMS', name: 'Tribunal de Justiça de Mato Grosso do Sul' },
			],
		})

		const session = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'fetch-courts@example.com',
				password: '12345678',
			})

		accessToken = session.body.accessToken
	})

	afterAll(async () => {
		await app.close()
	})

	test('[GET] /v1/tribunais', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/tribunais')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.courts.map((court: { acronym: string }) => court.acronym),
		).toEqual(['TJMS', 'TJSP', 'TRF1'])
		expect(response.body.courts[1]).toEqual({
			id: expect.any(String),
			acronym: 'TJSP',
			name: 'Tribunal de Justiça de São Paulo',
		})
	})

	test('[GET] /v1/tribunais without token', async () => {
		const response = await request(app.getHttpServer()).get('/v1/tribunais')

		expect(response.statusCode).toBe(401)
	})

	test('[GET] /v1/tribunais with an invalid token', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/tribunais')
			.set('Authorization', 'Bearer invalid-token')

		expect(response.statusCode).toBe(401)
	})
})
