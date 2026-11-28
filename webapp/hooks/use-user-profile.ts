'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchUserProfileService } from '@/services/fetch-user-profile-service'

const USER_PROFILE_STALE_TIME_IN_MS = 1000 * 60 * 30

export const useUserProfile = () =>
	useQuery({
		queryKey: ['user-profile'],
		queryFn: fetchUserProfileService,
		staleTime: USER_PROFILE_STALE_TIME_IN_MS,
	})
