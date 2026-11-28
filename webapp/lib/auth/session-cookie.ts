import { cookies } from 'next/headers'
import { env } from '@/lib/env'
import {
	DEFAULT_SESSION_MAX_AGE_IN_SECONDS,
	SESSION_COOKIE_NAME,
} from './constants'

const MILLISECONDS_IN_A_SECOND = 1000
const JWT_PAYLOAD_INDEX = 1

interface JwtPayload {
	exp?: number
}

const decodeJwtPayload = (token: string): JwtPayload | null => {
	const payload = token.split('.')[JWT_PAYLOAD_INDEX]

	if (!payload) return null

	try {
		return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
	} catch {
		return null
	}
}

const calculateMaxAge = (token: string): number => {
	const expiresAt = decodeJwtPayload(token)?.exp

	if (!expiresAt) return DEFAULT_SESSION_MAX_AGE_IN_SECONDS

	const nowInSeconds = Math.floor(Date.now() / MILLISECONDS_IN_A_SECOND)

	return Math.max(expiresAt - nowInSeconds, 0)
}

export const setSessionCookie = async (token: string) => {
	const cookieStore = await cookies()

	cookieStore.set(SESSION_COOKIE_NAME, token, {
		httpOnly: true,
		secure: env.NODE_ENV === 'production',
		sameSite: 'lax',
		path: '/',
		maxAge: calculateMaxAge(token),
	})
}

export const clearSessionCookie = async () => {
	const cookieStore = await cookies()

	cookieStore.delete(SESSION_COOKIE_NAME)
}
