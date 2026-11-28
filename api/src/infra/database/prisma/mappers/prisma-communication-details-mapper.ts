import { Prisma } from '@generated/prisma/client'
import { CommunicationDetails } from '@/domain/communications/enterprise/entities/value-objects/communication-details'
import {
	communicationInclude,
	PrismaCommunicationMapper,
} from './prisma-communication-mapper'

export const communicationDetailsInclude = {
	...communicationInclude,
	case: {
		include: { court: true },
	},
} satisfies Prisma.CommunicationInclude

type PrismaCommunicationDetails = Prisma.CommunicationGetPayload<{
	include: typeof communicationDetailsInclude
}>

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class PrismaCommunicationDetailsMapper {
	static toDomain(raw: PrismaCommunicationDetails): CommunicationDetails {
		return CommunicationDetails.create({
			communication: PrismaCommunicationMapper.toDomain(raw),
			caseNumber: raw.case.number,
			formattedCaseNumber: raw.case.formattedNumber,
			caseClassName: raw.case.class,
			courtAcronym: raw.case.court.acronym,
		})
	}
}
