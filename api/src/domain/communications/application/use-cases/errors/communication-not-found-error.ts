import { UseCaseError } from '@/core/errors/use-case-error'

export class CommunicationNotFoundError extends Error implements UseCaseError {
	constructor(identifier: string) {
		super(`Communication "${identifier}" not found.`)
	}
}
