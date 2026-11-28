import { api } from '@/lib/api/client'

export const signOutService = async () => {
	await api.post('/auth/sign-out')
}
