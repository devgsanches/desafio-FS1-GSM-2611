import { format, isValid, parse } from 'date-fns'

const QUERY_DATE_FORMAT = 'yyyy-MM-dd'

const displayDateFormatter = new Intl.DateTimeFormat('pt-BR', {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	timeZone: 'UTC',
})

const localDisplayDateFormatter = new Intl.DateTimeFormat('pt-BR', {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
})

export const formatApiDate = (isoDate: string) => {
	const date = new Date(isoDate)

	return isValid(date) ? displayDateFormatter.format(date) : isoDate
}

export const formatLocalDate = (date: Date) =>
	localDisplayDateFormatter.format(date)

export const toQueryDate = (date: Date) => format(date, QUERY_DATE_FORMAT)

export const parseQueryDate = (value: string | null | undefined) => {
	if (!value) return undefined

	const date = parse(value, QUERY_DATE_FORMAT, new Date())

	return isValid(date) && toQueryDate(date) === value ? date : undefined
}

export const capitalize = (value: string) =>
	value.charAt(0).toUpperCase() + value.slice(1)
