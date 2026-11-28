'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchCaseDetailsService } from '@/services/fetch-case-details-service'

interface UseCaseDetailsInput {
	caseNumber: string
	page: number
	enabled: boolean
}

export const useCaseDetails = ({
	caseNumber,
	page,
	enabled,
}: UseCaseDetailsInput) =>
	useQuery({
		queryKey: ['case', caseNumber, page],
		queryFn: () => fetchCaseDetailsService({ caseNumber, page }),
		placeholderData: keepPreviousData,
		enabled,
	})
