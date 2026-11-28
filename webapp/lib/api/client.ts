import axios, { isAxiosError } from 'axios'
import { AUTH_ROUTES } from '@/lib/auth/constants'
import { HTTP_STATUS } from '@/lib/http/http-status'

const AUTHENTICATED_PREFIX = '/v1/'

export const api = axios.create({
	baseURL: '/api',
})

api.interceptors.response.use(undefined, (error: unknown) => {
	const isExpiredSession =
		isAxiosError(error) &&
		error.response?.status === HTTP_STATUS.unauthorized &&
		error.config?.url?.startsWith(AUTHENTICATED_PREFIX)

	if (isExpiredSession && typeof window !== 'undefined') {
		window.location.assign(AUTH_ROUTES.signIn)
	}

	return Promise.reject(error)
})
