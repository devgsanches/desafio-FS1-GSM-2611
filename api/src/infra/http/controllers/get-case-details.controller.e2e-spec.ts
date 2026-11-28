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

describe('Get case details (E2E)', () => {
	let app: INestApplication
	let prisma: PrismaService
	let accessToken: string
	let caseId: string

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
				email: 'get-case-details@example.com',
				password: await hash('12345678', 8),
			},
		})

		const court = await prisma.court.create({
			data: { acronym: 'TJSP', name: 'Tribunal de Justiça de São Paulo' },
		})

		const lawsuit = await prisma.case.create({
			data: {
				number: '54490243320218120119',
				formattedNumber: '5449024-33.2021.8.12.0119',
				class: 'Procedimento comum',
				courtId: court.id,
			},
		})

		caseId = lawsuit.id

		for (const [index, date] of [
			'2025-08-01',
			'2025-08-10',
			'2025-08-16',
		].entries()) {
			await prisma.communication.create({
				data: {
					id: BigInt(index + 1),
					caseId: lawsuit.id,
					judicialBody: '1ª Vara Cível',
					availabilityDate: new Date(date),
					type: 'Intimação',
					medium: 'D',
					mediumName: 'Diário de Justiça Eletrônico Nacional',
					text:
						index === 2
							? 'Certifica-se que a presente decisão transitou em julgado.'
							: 'Fica a parte intimada. Publique-se.',
					becameFinal: index === 2,
				},
			})
		}

		const session = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'get-case-details@example.com',
				password: '12345678',
			})

		accessToken = session.body.accessToken
	})

	afterAll(async () => {
		await app.close()
	})

	test.each([
		['with mask', '5449024-33.2021.8.12.0119'],
		['without mask', '54490243320218120119'],
	])('[GET] /v1/processos/:numero %s', async (_, numero) => {
		const response = await request(app.getHttpServer())
			.get(`/v1/processos/${numero}`)
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(response.body.case).toEqual({
			id: caseId,
			number: '54490243320218120119',
			formattedNumber: '5449024-33.2021.8.12.0119',
			class: 'Procedimento comum',
			court: {
				acronym: 'TJSP',
				name: 'Tribunal de Justiça de São Paulo',
			},
			becameFinal: true,
			communicationsCount: 3,
		})
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['3', '2', '1'])
		expect(response.body.meta).toEqual({
			page: 1,
			pageSize: 10,
			total: 3,
			totalPages: 1,
		})
	})

	test('[GET] /v1/processos/:numero?page=2&pageSize=2', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/processos/54490243320218120119')
			.query({ page: 2, pageSize: 2 })
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['1'])
	})

	test('[GET] /v1/processos/:numero not found', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/processos/00000000000000000000')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(404)
	})

	test('[GET] /v1/processos/:numero with an invalid number', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/processos/123')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(400)
	})

	test('[GET] /v1/processos/:numero without token', async () => {
		const response = await request(app.getHttpServer()).get(
			'/v1/processos/54490243320218120119',
		)

		expect(response.statusCode).toBe(401)
	})
})
