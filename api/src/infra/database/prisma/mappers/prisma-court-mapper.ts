import { Court as PrismaCourt } from '@generated/prisma/client'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { Court } from '@/domain/communications/enterprise/entities/court'

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class PrismaCourtMapper {
	static toDomain(raw: PrismaCourt): Court {
		return Court.create(
			{
				acronym: raw.acronym,
				name: raw.name,
			},
			new UniqueEntityId(raw.id),
		)
	}
}
