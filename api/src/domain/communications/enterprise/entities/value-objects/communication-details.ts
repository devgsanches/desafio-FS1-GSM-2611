import { ValueObject } from '@/core/entities/value-object'
import type { Communication } from '../communication'

export interface CommunicationDetailsProps {
	communication: Communication
	caseNumber: string
	formattedCaseNumber: string
	caseClassName: string
	courtAcronym: string
}

export class CommunicationDetails extends ValueObject<CommunicationDetailsProps> {
	get communication() {
		return this.props.communication
	}

	get caseNumber() {
		return this.props.caseNumber
	}

	get formattedCaseNumber() {
		return this.props.formattedCaseNumber
	}

	get caseClassName() {
		return this.props.caseClassName
	}

	get courtAcronym() {
		return this.props.courtAcronym
	}

	static create(props: CommunicationDetailsProps) {
		return new CommunicationDetails(props)
	}
}
