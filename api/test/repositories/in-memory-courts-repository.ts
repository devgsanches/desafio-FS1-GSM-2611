import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import type { CourtsRepository } from '@/domain/communications/application/repositories/courts-repository'
import type { Court } from '@/domain/communications/enterprise/entities/court'

export class InMemoryCourtsRepository implements CourtsRepository {
	public items: Court[] = []

	async create(court: Court) {
		this.items.push(court)
	}

	async findMany() {
		return [...this.items].sort((a, b) => a.acronym.localeCompare(b.acronym))
	}

	findById(id: UniqueEntityId) {
		return this.items.find((item) => item.id.equals(id)) ?? null
	}
}
