import { CaseWithCourt } from '@/domain/communications/enterprise/entities/value-objects/case-with-court'
import { CommunicationDetails } from '@/domain/communications/enterprise/entities/value-objects/communication-details'
import {
	CommunicationPresenter,
	PaginationInput,
	toPaginationMeta,
} from './communication-presenter'

interface CaseDetailsInput extends PaginationInput {
	details: CaseWithCourt
	becameFinal: boolean
	communications: CommunicationDetails[]
}

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class CasePresenter {
	static toHTTPDetails({
		details,
		becameFinal,
		communications,
		...pagination
	}: CaseDetailsInput) {
		return {
			case: {
				id: details.case.id.toString(),
				number: details.case.number.value,
				formattedNumber: details.case.formattedNumber,
				class: details.case.className,
				court: {
					acronym: details.court.acronym,
					name: details.court.name,
				},
				becameFinal,
				communicationsCount: pagination.total,
			},
			communications: communications.map(CommunicationPresenter.toHTTPItem),
			meta: toPaginationMeta(pagination),
		}
	}
}
