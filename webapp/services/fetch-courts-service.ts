import { api } from '@/lib/api/client'
import type { CourtList } from '@/lib/types/communication'

export const fetchCourtsService = async () => {
	const { data } = await api.get<CourtList>('/v1/tribunais')

	return data
}
