import { Prisma } from '@generated/prisma/client'
import { CaseWithCourt } from '@/domain/communications/enterprise/entities/value-objects/case-with-court'
import { PrismaCaseMapper } from './prisma-case-mapper'
import { PrismaCourtMapper } from './prisma-court-mapper'

export const caseWithCourtInclude = {
	court: true,
} satisfies Prisma.CaseInclude

type PrismaCaseWithCourt = Prisma.CaseGetPayload<{
	include: typeof caseWithCourtInclude
}>

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class PrismaCaseWithCourtMapper {
	static toDomain(raw: PrismaCaseWithCourt): CaseWithCourt {
		return CaseWithCourt.create({
			case: PrismaCaseMapper.toDomain(raw),
			court: PrismaCourtMapper.toDomain(raw.court),
		})
	}
}
