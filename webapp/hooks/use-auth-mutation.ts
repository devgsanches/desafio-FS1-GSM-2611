'use client'

import { useMutation } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { useRouter } from 'next/navigation'
import { AUTH_ROUTES } from '@/lib/auth/constants'
import type { RouteErrorBody } from '@/lib/http/route-response'

interface UseAuthMutationInput<TVariables> {
	mutationKey: string[]
	mutationFn: (variables: TVariables) => Promise<void>
}

export const useAuthMutation = <TVariables>({
	mutationKey,
	mutationFn,
}: UseAuthMutationInput<TVariables>) => {
	const router = useRouter()

	return useMutation<void, AxiosError<RouteErrorBody>, TVariables>({
		mutationKey,
		mutationFn,
		onSuccess: () => {
			router.replace(AUTH_ROUTES.home)
			router.refresh()
		},
	})
}
