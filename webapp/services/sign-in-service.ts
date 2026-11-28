import { api } from '@/lib/api/client'
import type { SignInInput } from '@/lib/validations/auth'

export const signInService = async ({ email, password }: SignInInput) => {
	await api.post('/auth/sign-in', { email, password })
}
