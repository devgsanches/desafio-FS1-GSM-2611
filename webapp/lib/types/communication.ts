export interface PaginationMeta {
	page: number
	pageSize: number
	total: number
	totalPages: number
}

export interface Recipient {
	name: string
	pole: string
}

export interface Lawyer {
	name: string
	oabNumber: string
	oabState: string
}

export interface Communication {
	id: string
	caseNumber: string
	formattedCaseNumber: string
	caseClass: string
	court: string
	judicialBody: string
	availabilityDate: string
	type: string
	medium: string
	mediumName: string
	text: string
	becameFinal: boolean
	recipients: Recipient[]
	lawyers: Lawyer[]
}

export interface CommunicationList {
	communications: Communication[]
	meta: PaginationMeta
}

export interface Court {
	id: string
	acronym: string
	name: string
}

export interface CourtList {
	courts: Court[]
}

export interface CaseSummary {
	id: string
	number: string
	formattedNumber: string
	class: string
	court: Pick<Court, 'acronym' | 'name'>
	becameFinal: boolean
	communicationsCount: number
}

export interface CaseDetails {
	case: CaseSummary
	communications: Communication[]
	meta: PaginationMeta
}
