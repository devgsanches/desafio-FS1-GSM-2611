import { cookies } from 'next/headers'
import { type NextRequest, NextResponse } from 'next/server'
import { serverApi } from '@/lib/api/server-api'
import { AUTH_ERROR_MESSAGES, SESSION_COOKIE_NAME } from '@/lib/auth/constants'
import { clearSessionCookie } from '@/lib/auth/session-cookie'
import { HTTP_STATUS } from '@/lib/http/http-status'
import {
	respondWithError,
	respondWithServiceUnavailable,
} from '@/lib/http/route-response'

interface ProxyRouteContext {
	params: Promise<{ path: string[] }>
}

const API_PREFIX = '/v1'
const METHODS_WITHOUT_BODY = ['GET', 'HEAD']
const NULL_BODY_STATUSES = [204, 205, 304]
const FORBIDDEN_SEGMENTS = ['.', '..']

const respondWithUnauthorized = () =>
	respondWithError({
		status: HTTP_STATUS.unauthorized,
		message: AUTH_ERROR_MESSAGES.sessionExpired,
	})

const buildApiPath = (segments: string[]) => {
	if (segments.some((segment) => FORBIDDEN_SEGMENTS.includes(segment))) {
		return null
	}

	return `${API_PREFIX}/${segments.map(encodeURIComponent).join('/')}`
}

const readRequestBody = async (request: NextRequest) => {
	if (METHODS_WITHOUT_BODY.includes(request.method)) return undefined

	const body = await request.arrayBuffer()

	return body.byteLength > 0 ? Buffer.from(body) : undefined
}

const forwardToApi = async (
	request: NextRequest,
	{ params }: ProxyRouteContext,
) => {
	const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value

	if (!token) return respondWithUnauthorized()

	const apiPath = buildApiPath((await params).path)

	if (!apiPath) {
		return respondWithError({
			status: HTTP_STATUS.badRequest,
			message: AUTH_ERROR_MESSAGES.invalidData,
		})
	}

	try {
		const contentType = request.headers.get('content-type')
		const response = await serverApi.request<ArrayBuffer>({
			method: request.method,
			url: apiPath,
			params: request.nextUrl.searchParams,
			data: await readRequestBody(request),
			headers: {
				Authorization: `Bearer ${token}`,
				...(contentType && { 'Content-Type': contentType }),
			},
			responseType: 'arraybuffer',
			validateStatus: () => true,
		})

		if (response.status === HTTP_STATUS.unauthorized) {
			await clearSessionCookie()
		}

		const hasBody =
			!NULL_BODY_STATUSES.includes(response.status) &&
			response.data.byteLength > 0
		const responseContentType = response.headers['content-type']

		return new NextResponse(hasBody ? response.data : null, {
			status: response.status,
			headers: responseContentType
				? { 'Content-Type': String(responseContentType) }
				: undefined,
		})
	} catch {
		return respondWithServiceUnavailable()
	}
}

export const GET = forwardToApi
export const POST = forwardToApi
export const PUT = forwardToApi
export const PATCH = forwardToApi
export const DELETE = forwardToApi
