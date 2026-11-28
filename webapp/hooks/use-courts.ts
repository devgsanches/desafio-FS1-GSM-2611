'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchCourtsService } from '@/services/fetch-courts-service'

const COURTS_STALE_TIME_IN_MS = 1000 * 60 * 60

export const useCourts = () =>
	useQuery({
		queryKey: ['courts'],
		queryFn: fetchCourtsService,
		staleTime: COURTS_STALE_TIME_IN_MS,
	})
