import { faker } from '@faker-js/faker'
import { Pole } from '@generated/prisma/enums'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import {
	Communication,
	CommunicationProps,
} from '@/domain/communications/enterprise/entities/communication'
import { Lawyer } from '@/domain/communications/enterprise/entities/value-objects/lawyer'
import { Recipient } from '@/domain/communications/enterprise/entities/value-objects/recipient'

export function makeCommunication(
	override: Partial<CommunicationProps> = {},
	id?: UniqueEntityId,
) {
	const communication = Communication.create(
		{
			caseId: new UniqueEntityId(),
			judicialBody: '1ª Vara Cível',
			availabilityDate: faker.date.between({
				from: '2025-01-01',
				to: '2025-12-31',
			}),
			type: 'Intimação',
			medium: 'D',
			mediumName: 'Diário de Justiça Eletrônico Nacional',
			text: faker.lorem.paragraph(),
			recipients: [
				Recipient.create({ name: faker.person.fullName(), pole: Pole.ACTIVE }),
			],
			lawyers: [
				Lawyer.create({
					name: faker.person.fullName(),
					oabNumber: faker.string.numeric(6),
					oabState: 'SP',
				}),
			],
			...override,
		},
		id ??
			new UniqueEntityId(
				faker.number.int({ min: 1, max: 999_999_999 }).toString(),
			),
	)

	return communication
}
