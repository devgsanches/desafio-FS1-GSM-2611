'use client'

import { signUpService } from '@/services/sign-up-service'
import { useAuthMutation } from './use-auth-mutation'

export const useSignUp = () =>
	useAuthMutation({
		mutationKey: ['auth', 'sign-up'],
		mutationFn: signUpService,
	})
