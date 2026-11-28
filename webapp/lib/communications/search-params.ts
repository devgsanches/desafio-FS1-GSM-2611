import { parseQueryDate } from '@/lib/formatters/date'
import { CNJ_NUMBER_REGEX, FIRST_PAGE } from './constants'

export const isValidCaseNumber = (value: string) =>
	CNJ_NUMBER_REGEX.test(value.trim())

export const parsePage = (value: string | null) => {
	const page = Number(value)

	return Number.isInteger(page) && page >= FIRST_PAGE ? page : FIRST_PAGE
}

export const readCaseNumber = (value: string | null) =>
	value && isValidCaseNumber(value) ? value.trim() : undefined

export const readQueryDate = (value: string | null) =>
	parseQueryDate(value) ? (value ?? undefined) : undefined

export const readOptionalText = (value: string | null) =>
	value?.trim() || undefined
