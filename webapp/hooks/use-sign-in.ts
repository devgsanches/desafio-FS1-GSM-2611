'use client'

import { signInService } from '@/services/sign-in-service'
import { useAuthMutation } from './use-auth-mutation'

export const useSignIn = () =>
	useAuthMutation({
		mutationKey: ['auth', 'sign-in'],
		mutationFn: signInService,
	})
