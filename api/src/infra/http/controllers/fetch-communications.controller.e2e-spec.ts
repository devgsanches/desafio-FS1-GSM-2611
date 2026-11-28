import { Pole } from '@generated/prisma/enums'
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

describe('Fetch communications (E2E)', () => {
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
				email: 'fetch-communications@example.com',
				password: await hash('12345678', 8),
			},
		})

		const tjsp = await prisma.court.create({
			data: { acronym: 'TJSP', name: 'Tribunal de Justiça de São Paulo' },
		})
		const tjms = await prisma.court.create({
			data: {
				acronym: 'TJMS',
				name: 'Tribunal de Justiça de Mato Grosso do Sul',
			},
		})

		const tjspCase = await prisma.case.create({
			data: {
				number: '54490243320218120119',
				formattedNumber: '5449024-33.2021.8.12.0119',
				class: 'Procedimento comum',
				courtId: tjsp.id,
			},
		})
		const tjmsCase = await prisma.case.create({
			data: {
				number: '35508681120194010462',
				formattedNumber: '3550868-11.2019.4.01.0462',
				class: 'Cumprimento de sentença',
				courtId: tjms.id,
			},
		})

		const communications = [
			{ id: 1n, caseId: tjspCase.id, date: '2025-06-01' },
			{ id: 2n, caseId: tjspCase.id, date: '2025-06-15' },
			{ id: 3n, caseId: tjmsCase.id, date: '2025-06-15' },
			{ id: 4n, caseId: tjmsCase.id, date: '2025-06-30' },
			{ id: 5n, caseId: tjspCase.id, date: '2025-07-10' },
		]

		for (const { id, caseId, date } of communications) {
			await prisma.communication.create({
				data: {
					id,
					caseId,
					judicialBody: '1ª Vara Cível',
					availabilityDate: new Date(date),
					type: 'Intimação',
					medium: 'D',
					mediumName: 'Diário de Justiça Eletrônico Nacional',
					text: 'Fica a parte intimada. Publique-se.',
					recipients: {
						create: [{ name: 'Beatriz Silva Santos', pole: Pole.ACTIVE }],
					},
				},
			})
		}

		const session = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'fetch-communications@example.com',
				password: '12345678',
			})

		accessToken = session.body.accessToken
	})

	afterAll(async () => {
		await app.close()
	})

	test('[GET] /v1/comunicacoes', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(response.body.meta).toEqual({
			page: 1,
			pageSize: 10,
			total: 5,
			totalPages: 1,
		})
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['5', '4', '3', '2', '1'])
		expect(response.body.communications[0]).toEqual(
			expect.objectContaining({
				id: '5',
				caseNumber: '54490243320218120119',
				formattedCaseNumber: '5449024-33.2021.8.12.0119',
				caseClass: 'Procedimento comum',
				court: 'TJSP',
				type: 'Intimação',
				availabilityDate: '2025-07-10T00:00:00.000Z',
				recipients: [{ name: 'Beatriz Silva Santos', pole: Pole.ACTIVE }],
			}),
		)
	})

	test.each([
		['without mask', '54490243320218120119'],
		['with mask', '5449024-33.2021.8.12.0119'],
	])('[GET] /v1/comunicacoes?numeroProcesso %s', async (_, numeroProcesso) => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.query({ numeroProcesso })
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['5', '2', '1'])
	})

	test('[GET] /v1/comunicacoes?tribunal=tjms', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.query({ tribunal: 'tjms' })
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['4', '3'])
	})

	test('[GET] /v1/comunicacoes with an inclusive date range', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.query({ dataInicio: '2025-06-15', dataFim: '2025-06-30' })
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['4', '3', '2'])
	})

	test('[GET] /v1/comunicacoes with combined filters', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.query({
				tribunal: 'TJSP',
				dataInicio: '2025-06-01',
				dataFim: '2025-06-30',
			})
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['2', '1'])
	})

	test('[GET] /v1/comunicacoes?page=2&pageSize=2', async () => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.query({ page: 2, pageSize: 2 })
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(
			response.body.communications.map(({ id }: { id: string }) => id),
		).toEqual(['3', '2'])
		expect(response.body.meta).toEqual({
			page: 2,
			pageSize: 2,
			total: 5,
			totalPages: 3,
		})
	})

	test.each([
		['pageSize above 50', { pageSize: 51 }],
		['pageSize zero', { pageSize: 0 }],
		['page zero', { page: 0 }],
		['an invalid date format', { dataInicio: '10/06/2025' }],
		['an impossible date', { dataFim: '2025-02-30' }],
		['an invalid case number', { numeroProcesso: '123' }],
		[
			'start date after end date',
			{ dataInicio: '2025-07-01', dataFim: '2025-06-01' },
		],
		['an unknown query param', { foo: 'bar' }],
	])('[GET] /v1/comunicacoes with %s', async (_, query) => {
		const response = await request(app.getHttpServer())
			.get('/v1/comunicacoes')
			.query(query)
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(400)
	})

	test('[GET] /v1/comunicacoes without token', async () => {
		const response = await request(app.getHttpServer()).get('/v1/comunicacoes')

		expect(response.statusCode).toBe(401)
	})
})
