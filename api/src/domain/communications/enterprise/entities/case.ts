import { Entity } from '@/core/entities/entity'
import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import type { CaseNumber } from './value-objects/case-number'

export interface CaseProps {
	number: CaseNumber
	formattedNumber: string
	className: string
	courtId: UniqueEntityId
}

export class Case extends Entity<CaseProps> {
	get number(): CaseNumber {
		return this.props.number
	}

	get formattedNumber(): string {
		return this.props.formattedNumber
	}

	get className(): string {
		return this.props.className
	}

	get courtId(): UniqueEntityId {
		return this.props.courtId
	}

	static create(props: CaseProps, id?: UniqueEntityId) {
		const lawsuit = new Case(props, id)

		return lawsuit
	}
}
