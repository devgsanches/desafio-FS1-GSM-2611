import { faker } from '@faker-js/faker'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import {
	Court,
	CourtProps,
} from '@/domain/communications/enterprise/entities/court'

export function makeCourt(
	override: Partial<CourtProps> = {},
	id?: UniqueEntityId,
) {
	const court = Court.create(
		{
			acronym: `TJ${faker.string.alpha({ length: 2, casing: 'upper' })}`,
			name: `Tribunal de Justiça de ${faker.location.state()}`,
			...override,
		},
		id,
	)

	return court
}
