import type { CaseNumber } from '../../enterprise/entities/value-objects/case-number'
import { CaseWithCourt } from '../../enterprise/entities/value-objects/case-with-court'

export abstract class CasesRepository {
	abstract findWithCourtByNumber(
		number: CaseNumber,
	): Promise<CaseWithCourt | null>
}
