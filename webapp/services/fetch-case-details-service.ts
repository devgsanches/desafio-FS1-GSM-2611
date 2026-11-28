import { api } from '@/lib/api/client'
import type { CaseDetails } from '@/lib/types/communication'

interface FetchCaseDetailsInput {
	caseNumber: string
	page: number
}

export const fetchCaseDetailsService = async ({
	caseNumber,
	page,
}: FetchCaseDetailsInput) => {
	const { data } = await api.get<CaseDetails>(
		`/v1/processos/${encodeURIComponent(caseNumber)}`,
		{ params: { page } },
	)

	return data
}
