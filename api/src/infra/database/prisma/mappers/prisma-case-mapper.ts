import { Case as PrismaCase } from '@generated/prisma/client'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { Case } from '@/domain/communications/enterprise/entities/case'
import { CaseNumber } from '@/domain/communications/enterprise/entities/value-objects/case-number'

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class PrismaCaseMapper {
	static toDomain(raw: PrismaCase): Case {
		return Case.create(
			{
				number: CaseNumber.create(raw.number),
				formattedNumber: raw.formattedNumber,
				className: raw.class,
				courtId: new UniqueEntityId(raw.courtId),
			},
			new UniqueEntityId(raw.id),
		)
	}
}
