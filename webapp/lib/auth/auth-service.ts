import { isAxiosError } from 'axios'
import { NextResponse } from 'next/server'
import { serverApi } from '@/lib/api/server-api'
import { HTTP_STATUS } from '@/lib/http/http-status'
import {
	respondWithApiError,
	respondWithServiceUnavailable,
} from '@/lib/http/route-response'
import type { SignInInput, SignUpRequestInput } from '@/lib/validations/auth'
import { setSessionCookie } from './session-cookie'

interface AuthenticateResponse {
	accessToken: string
}

const API_PATHS = {
	login: '/v1/auth/login',
	register: '/v1/auth/register',
} as const

const authenticateAndPersistSession = async (credentials: SignInInput) => {
	const response = await serverApi.post<AuthenticateResponse>(
		API_PATHS.login,
		credentials,
	)
	const accessToken = response.data?.accessToken

	if (!accessToken) return respondWithServiceUnavailable()

	await setSessionCookie(accessToken)

	return new NextResponse(null, { status: HTTP_STATUS.noContent })
}

const registerAndPersistSession = async (input: SignUpRequestInput) => {
	await serverApi.post(API_PATHS.register, input)

	return authenticateAndPersistSession({
		email: input.email,
		password: input.password,
	})
}

const runSafely = async (handler: () => Promise<NextResponse>) => {
	try {
		return await handler()
	} catch (error) {
		if (isAxiosError(error) && error.response) {
			return respondWithApiError(error.response.status)
		}

		return respondWithServiceUnavailable()
	}
}

export const signIn = (credentials: SignInInput) =>
	runSafely(() => authenticateAndPersistSession(credentials))

export const signUp = (input: SignUpRequestInput) =>
	runSafely(() => registerAndPersistSession(input))
