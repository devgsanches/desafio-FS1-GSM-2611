import { ValueObject } from '@/core/entities/value-object'
import type { Case } from '../case'
import type { Court } from '../court'

export interface CaseWithCourtProps {
	case: Case
	court: Court
}

export class CaseWithCourt extends ValueObject<CaseWithCourtProps> {
	get case() {
		return this.props.case
	}

	get court() {
		return this.props.court
	}

	static create(props: CaseWithCourtProps) {
		return new CaseWithCourt(props)
	}
}
