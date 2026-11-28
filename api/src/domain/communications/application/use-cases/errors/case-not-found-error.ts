import { UseCaseError } from '@/core/errors/use-case-error'

export class CaseNotFoundError extends Error implements UseCaseError {
	constructor(identifier: string) {
		super(`Case "${identifier}" not found.`)
	}
}
