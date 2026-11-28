import { api } from '@/lib/api/client'
import type { UserProfile } from '@/lib/types/user'

export const fetchUserProfileService = async () => {
	const { data } = await api.get<UserProfile>('/v1/me')

	return data
}
