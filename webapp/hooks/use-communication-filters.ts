'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { COMMUNICATION_FILTER_PARAMS } from '@/lib/communications/constants'
import {
	parsePage,
	readCaseNumber,
	readOptionalText,
	readQueryDate,
} from '@/lib/communications/search-params'
import type { CommunicationFilters } from '@/services/fetch-communications-service'

type FilterParamName =
	(typeof COMMUNICATION_FILTER_PARAMS)[keyof typeof COMMUNICATION_FILTER_PARAMS]

export type FilterUpdates = Partial<Record<FilterParamName, string | undefined>>

export const useCommunicationFilters = () => {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()

	const filters = useMemo<CommunicationFilters>(
		() => ({
			caseNumber: readCaseNumber(
				searchParams.get(COMMUNICATION_FILTER_PARAMS.caseNumber),
			),
			court: readOptionalText(
				searchParams.get(COMMUNICATION_FILTER_PARAMS.court),
			),
			startDate: readQueryDate(
				searchParams.get(COMMUNICATION_FILTER_PARAMS.startDate),
			),
			endDate: readQueryDate(
				searchParams.get(COMMUNICATION_FILTER_PARAMS.endDate),
			),
			page: parsePage(searchParams.get(COMMUNICATION_FILTER_PARAMS.page)),
		}),
		[searchParams],
	)

	const updateFilters = useCallback(
		(updates: FilterUpdates) => {
			const nextParams = new URLSearchParams(searchParams.toString())
			const isPageChange = COMMUNICATION_FILTER_PARAMS.page in updates

			for (const [name, value] of Object.entries(updates)) {
				if (value) nextParams.set(name, value)
				else nextParams.delete(name)
			}

			if (!isPageChange) nextParams.delete(COMMUNICATION_FILTER_PARAMS.page)

			const query = nextParams.toString()
			const url = query ? `${pathname}?${query}` : pathname

			if (isPageChange) router.push(url)
			else router.replace(url, { scroll: false })
		},
		[pathname, router, searchParams],
	)

	return {
		filters,
		rawCaseNumber:
			searchParams.get(COMMUNICATION_FILTER_PARAMS.caseNumber) ?? '',
		updateFilters,
	}
}
