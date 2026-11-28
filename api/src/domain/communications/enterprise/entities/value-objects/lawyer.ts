import { ValueObject } from '@/core/entities/value-object'

export interface LawyerProps {
	name: string
	oabNumber: string
	oabState: string
}

export class Lawyer extends ValueObject<LawyerProps> {
	get name() {
		return this.props.name
	}

	get oabNumber() {
		return this.props.oabNumber
	}

	get oabState() {
		return this.props.oabState
	}

	static create(props: LawyerProps) {
		return new Lawyer(props)
	}
}
