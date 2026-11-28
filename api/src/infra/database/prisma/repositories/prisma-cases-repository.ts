import { Injectable } from '@nestjs/common'
import { CasesRepository } from '@/domain/communications/application/repositories/cases-repository'
import { CaseNumber } from '@/domain/communications/enterprise/entities/value-objects/case-number'
import { CaseWithCourt } from '@/domain/communications/enterprise/entities/value-objects/case-with-court'
import {
	caseWithCourtInclude,
	PrismaCaseWithCourtMapper,
} from '../mappers/prisma-case-with-court-mapper'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaCasesRepository implements CasesRepository {
	constructor(private readonly prisma: PrismaService) {}

	async findWithCourtByNumber(
		number: CaseNumber,
	): Promise<CaseWithCourt | null> {
		const lawsuit = await this.prisma.case.findUnique({
			where: {
				number: number.value,
			},
			include: caseWithCourtInclude,
		})

		if (!lawsuit) {
			return null
		}

		return PrismaCaseWithCourtMapper.toDomain(lawsuit)
	}
}
