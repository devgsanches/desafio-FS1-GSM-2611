import { Entity } from '@/core/entities/entity'
import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'
import type { Lawyer } from './value-objects/lawyer'
import type { Recipient } from './value-objects/recipient'

export interface CommunicationProps {
	caseId: UniqueEntityId
	judicialBody: string
	availabilityDate: Date
	type: string
	medium: string
	mediumName: string
	text: string
	becameFinal: boolean
	recipients: Recipient[]
	lawyers: Lawyer[]
}

export class Communication extends Entity<CommunicationProps> {
	get caseId(): UniqueEntityId {
		return this.props.caseId
	}

	get judicialBody(): string {
		return this.props.judicialBody
	}

	get availabilityDate(): Date {
		return this.props.availabilityDate
	}

	get type(): string {
		return this.props.type
	}

	get medium(): string {
		return this.props.medium
	}

	get mediumName(): string {
		return this.props.mediumName
	}

	get text(): string {
		return this.props.text
	}

	get becameFinal(): boolean {
		return this.props.becameFinal
	}

	get recipients(): Recipient[] {
		return this.props.recipients
	}

	get lawyers(): Lawyer[] {
		return this.props.lawyers
	}

	static create(
		props: Optional<
			CommunicationProps,
			'becameFinal' | 'recipients' | 'lawyers'
		>,
		id?: UniqueEntityId,
	) {
		const communication = new Communication(
			{
				...props,
				becameFinal: props.becameFinal ?? false,
				recipients: props.recipients ?? [],
				lawyers: props.lawyers ?? [],
			},
			id,
		)

		return communication
	}
}
