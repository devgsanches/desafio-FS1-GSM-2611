import type { AxiosError } from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { AUTH_ERROR_MESSAGES } from '@/lib/auth/constants'
import type { RouteErrorBody } from '@/lib/http/route-response'

export const SERVER_ERROR_KEY = 'root.server'

interface ApplyServerErrorsInput<T extends FieldValues> {
	error: AxiosError<RouteErrorBody>
	setError: UseFormSetError<T>
	fieldByStatus?: Partial<Record<number, Path<T>>>
}

export const applyServerErrors = <T extends FieldValues>({
	error,
	setError,
	fieldByStatus = {},
}: ApplyServerErrorsInput<T>) => {
	const status = error.response?.status
	const body = error.response?.data
	const message = body?.message ?? AUTH_ERROR_MESSAGES.unexpected
	const fieldEntries = Object.entries(body?.fieldErrors ?? {})

	for (const [field, messages] of fieldEntries) {
		const [fieldMessage] = messages ?? []
		if (fieldMessage) setError(field as Path<T>, { message: fieldMessage })
	}

	if (fieldEntries.length > 0) return

	const statusField = status ? fieldByStatus[status] : undefined

	if (statusField) {
		setError(statusField, { message }, { shouldFocus: true })
		return
	}

	setError(SERVER_ERROR_KEY, { message })
}
