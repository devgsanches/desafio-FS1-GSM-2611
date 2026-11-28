import { Prisma } from '@generated/prisma/client'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { Communication } from '@/domain/communications/enterprise/entities/communication'
import { Lawyer } from '@/domain/communications/enterprise/entities/value-objects/lawyer'
import { Recipient } from '@/domain/communications/enterprise/entities/value-objects/recipient'

export const communicationInclude = {
	recipients: {
		orderBy: { name: 'asc' },
	},
	lawyers: {
		include: { lawyer: true },
	},
} satisfies Prisma.CommunicationInclude

type PrismaCommunication = Prisma.CommunicationGetPayload<{
	include: typeof communicationInclude
}>

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class PrismaCommunicationMapper {
	static toDomain(raw: PrismaCommunication): Communication {
		return Communication.create(
			{
				caseId: new UniqueEntityId(raw.caseId),
				judicialBody: raw.judicialBody,
				availabilityDate: raw.availabilityDate,
				type: raw.type,
				medium: raw.medium,
				mediumName: raw.mediumName,
				text: raw.text,
				becameFinal: raw.becameFinal,
				recipients: raw.recipients.map((recipient) =>
					Recipient.create({ name: recipient.name, pole: recipient.pole }),
				),
				lawyers: raw.lawyers.map(({ lawyer }) =>
					Lawyer.create({
						name: lawyer.name,
						oabNumber: lawyer.oabNumber,
						oabState: lawyer.oabState,
					}),
				),
			},
			new UniqueEntityId(raw.id.toString()),
		)
	}
}
