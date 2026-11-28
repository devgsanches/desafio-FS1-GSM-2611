import { CommunicationDetails } from '@/domain/communications/enterprise/entities/value-objects/communication-details'

export interface PaginationInput {
	page: number
	pageSize: number
	total: number
}

export function toPaginationMeta({ page, pageSize, total }: PaginationInput) {
	return {
		page,
		pageSize,
		total,
		totalPages: Math.ceil(total / pageSize),
	}
}

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class CommunicationPresenter {
	static toHTTPList(
		communications: CommunicationDetails[],
		pagination: PaginationInput,
	) {
		return {
			communications: communications.map(CommunicationPresenter.toHTTPItem),
			meta: toPaginationMeta(pagination),
		}
	}

	static toHTTPItem(details: CommunicationDetails) {
		const { communication } = details

		return {
			id: communication.id.toString(),
			caseNumber: details.caseNumber,
			formattedCaseNumber: details.formattedCaseNumber,
			caseClass: details.caseClassName,
			court: details.courtAcronym,
			judicialBody: communication.judicialBody,
			availabilityDate: communication.availabilityDate,
			type: communication.type,
			medium: communication.medium,
			mediumName: communication.mediumName,
			text: communication.text,
			becameFinal: communication.becameFinal,
			recipients: communication.recipients.map((recipient) => ({
				name: recipient.name,
				pole: recipient.pole,
			})),
			lawyers: communication.lawyers.map((lawyer) => ({
				name: lawyer.name,
				oabNumber: lawyer.oabNumber,
				oabState: lawyer.oabState,
			})),
		}
	}
}
