import { Entity } from '@/core/entities/entity'
import type { UniqueEntityId } from '@/core/entities/unique-entity-id'

export interface CourtProps {
	acronym: string
	name: string
}

export class Court extends Entity<CourtProps> {
	get acronym(): string {
		return this.props.acronym
	}

	get name(): string {
		return this.props.name
	}

	static create(props: CourtProps, id?: UniqueEntityId) {
		const court = new Court(props, id)

		return court
	}
}
