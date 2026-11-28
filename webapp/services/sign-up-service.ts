import { api } from '@/lib/api/client'
import type { SignUpRequestInput } from '@/lib/validations/auth'

export const signUpService = async ({
	name,
	email,
	password,
}: SignUpRequestInput) => {
	await api.post('/auth/sign-up', { name, email, password })
}
