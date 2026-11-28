'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { AUTH_ROUTES } from '@/lib/auth/constants'
import { signOutService } from '@/services/sign-out-service'

export const useSignOut = () => {
	const router = useRouter()
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: ['auth', 'sign-out'],
		mutationFn: signOutService,
		onSettled: () => {
			queryClient.clear()
			router.replace(AUTH_ROUTES.signIn)
			router.refresh()
		},
	})
}
