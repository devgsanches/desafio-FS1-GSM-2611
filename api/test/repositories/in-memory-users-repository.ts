import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import type { UsersRepository } from '@/domain/communications/application/repositories/users-repository'
import { User } from '@/domain/communications/enterprise/entities/User'

export class InMemoryUsersRepository implements UsersRepository {
	public items: User[] = []

	async create(user: User): Promise<void> {
		this.items.push(user)
	}

	async findById(id: UniqueEntityId): Promise<User | null> {
		return this.items.find((item) => item.id.equals(id)) ?? null
	}

	async findByEmail(email: string): Promise<User | null> {
		const user = this.items.find((item) => item.email === email)

		if (!user) {
			return null
		}

		return user
	}
}
