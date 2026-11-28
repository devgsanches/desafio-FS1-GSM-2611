import { UseCaseError } from '@/core/errors/use-case-error'

export class InvalidDateRangeError extends Error implements UseCaseError {
	constructor() {
		super('Start date must be before or equal to end date.')
	}
}
