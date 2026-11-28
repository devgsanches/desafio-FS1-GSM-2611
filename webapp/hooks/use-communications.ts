'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
	type CommunicationFilters,
	fetchCommunicationsService,
} from '@/services/fetch-communications-service'

export const useCommunications = (filters: CommunicationFilters) =>
	useQuery({
		queryKey: ['communications', filters],
		queryFn: () => fetchCommunicationsService(filters),
		placeholderData: keepPreviousData,
	})
