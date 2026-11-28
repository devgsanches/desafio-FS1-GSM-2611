import { api } from '@/lib/api/client'
import type { CommunicationList } from '@/lib/types/communication'

export interface CommunicationFilters {
	caseNumber?: string
	court?: string
	startDate?: string
	endDate?: string
	page: number
}

export const fetchCommunicationsService = async ({
	caseNumber,
	court,
	startDate,
	endDate,
	page,
}: CommunicationFilters) => {
	const { data } = await api.get<CommunicationList>('/v1/comunicacoes', {
		params: {
			numeroProcesso: caseNumber,
			tribunal: court,
			dataInicio: startDate,
			dataFim: endDate,
			page,
		},
	})

	return data
}
