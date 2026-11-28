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

describe('Summarize communication (E2E)', () => {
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
				email: 'summarize-communication@example.com',
				password: await hash('12345678', 8),
			},
		})

		const court = await prisma.court.create({
			data: { acronym: 'TRF1', name: 'Tribunal Regional Federal da 1ª Região' },
		})

		const lawsuit = await prisma.case.create({
			data: {
				number: '35508681120194010462',
				formattedNumber: '3550868-11.2019.4.01.0462',
				class: 'Procedimento comum',
				courtId: court.id,
			},
		})

		await prisma.communication.create({
			data: {
				id: 418230120n,
				caseId: lawsuit.id,
				judicialBody: '6ª Vara - Seção Judiciária do Distrito Federal',
				availabilityDate: new Date('2025-06-10'),
				type: 'Intimação',
				medium: 'D',
				mediumName: 'Diário de Justiça Eletrônico Nacional',
				text: 'Fica a parte autora intimada para, no prazo de 10 dias úteis, manifestar-se sobre a expedição de requisição de pequeno valor (RPV). Publique-se. Intimem-se. Cumpra-se.',
			},
		})

		const session = await request(app.getHttpServer())
			.post('/v1/auth/login')
			.send({
				email: 'summarize-communication@example.com',
				password: '12345678',
			})

		accessToken = session.body.accessToken
	})

	afterAll(async () => {
		await app.close()
	})

	test('[POST] /v1/comunicacoes/:id/resumo', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/comunicacoes/418230120/resumo')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(200)
		expect(response.body).toEqual({
			summary:
				'Prazo: 10 dias úteis. Fica a parte autora intimada para, no prazo de 10 dias úteis, manifestar-se sobre a expedição de requisição de pequeno valor (RPV).',
		})
	})

	test('[POST] /v1/comunicacoes/:id/resumo not found', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/comunicacoes/1/resumo')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(404)
	})

	test('[POST] /v1/comunicacoes/:id/resumo with an invalid id', async () => {
		const response = await request(app.getHttpServer())
			.post('/v1/comunicacoes/abc/resumo')
			.set('Authorization', `Bearer ${accessToken}`)

		expect(response.statusCode).toBe(400)
	})

	test('[POST] /v1/comunicacoes/:id/resumo without token', async () => {
		const response = await request(app.getHttpServer()).post(
			'/v1/comunicacoes/418230120/resumo',
		)

		expect(response.statusCode).toBe(401)
	})
})
