import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import type { CasesRepository } from '@/domain/communications/application/repositories/cases-repository'
import type { Case } from '@/domain/communications/enterprise/entities/case'
import type { CaseNumber } from '@/domain/communications/enterprise/entities/value-objects/case-number'
import { CaseWithCourt } from '@/domain/communications/enterprise/entities/value-objects/case-with-court'
import type { InMemoryCourtsRepository } from './in-memory-courts-repository'

export class InMemoryCasesRepository implements CasesRepository {
	public items: Case[] = []

	constructor(private courtsRepository: InMemoryCourtsRepository) {}

	async create(lawsuit: Case) {
		this.items.push(lawsuit)
	}

	async findWithCourtByNumber(number: CaseNumber) {
		const lawsuit = this.items.find(
			(item) => item.number.value === number.value,
		)

		if (!lawsuit) {
			return null
		}

		const court = this.courtsRepository.findById(lawsuit.courtId)

		if (!court) {
			throw new Error(
				`Court "${lawsuit.courtId.toString()}" does not exist for case "${lawsuit.number.value}".`,
			)
		}

		return CaseWithCourt.create({ case: lawsuit, court })
	}

	findById(id: UniqueEntityId) {
		return this.items.find((item) => item.id.equals(id)) ?? null
	}
}
