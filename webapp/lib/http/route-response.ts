import { NextResponse } from 'next/server'
import { type ZodError, z } from 'zod'
import { AUTH_ERROR_MESSAGES } from '@/lib/auth/constants'
import { HTTP_STATUS } from './http-status'

export interface FieldErrors {
	[field: string]: string[] | undefined
}

export interface RouteErrorBody {
	message: string
	fieldErrors?: FieldErrors
}

interface ErrorResponseInput extends RouteErrorBody {
	status: number
}

const API_STATUS_MESSAGES: Record<number, string> = {
	[HTTP_STATUS.badRequest]: AUTH_ERROR_MESSAGES.invalidData,
	[HTTP_STATUS.unauthorized]: AUTH_ERROR_MESSAGES.invalidCredentials,
	[HTTP_STATUS.conflict]: AUTH_ERROR_MESSAGES.emailAlreadyExists,
}

export const respondWithError = ({
	status,
	message,
	fieldErrors,
}: ErrorResponseInput) => {
	return NextResponse.json<RouteErrorBody>({ message, fieldErrors }, { status })
}

export const respondWithValidationError = (error: ZodError) => {
	return respondWithError({
		status: HTTP_STATUS.badRequest,
		message: AUTH_ERROR_MESSAGES.invalidData,
		fieldErrors: z.flattenError(error).fieldErrors,
	})
}

export const respondWithApiError = (status: number) => {
	const message = API_STATUS_MESSAGES[status]

	if (!message) {
		return respondWithError({
			status: HTTP_STATUS.badGateway,
			message: AUTH_ERROR_MESSAGES.serviceUnavailable,
		})
	}

	return respondWithError({ status, message })
}

export const respondWithServiceUnavailable = () => {
	return respondWithError({
		status: HTTP_STATUS.badGateway,
		message: AUTH_ERROR_MESSAGES.serviceUnavailable,
	})
}

export const readJsonBody = async (request: Request): Promise<unknown> => {
	try {
		return await request.json()
	} catch {
		return null
	}
}
