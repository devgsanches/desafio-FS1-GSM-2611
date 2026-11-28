import { Entity } from '@/core/entities/entity'
import type { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export interface UserProps {
	name: string
	email: string
	password: string
	createdAt: Date
	updatedAt?: Date | null
}

export class User extends Entity<UserProps> {
	get name(): string {
		return this.props.name
	}

	get email(): string {
		return this.props.email
	}

	get password(): string {
		return this.props.password
	}

	set password(password: string) {
		this.props.password = password
		this.props.updatedAt = new Date()
	}

	get createdAt(): Date {
		return this.props.createdAt
	}

	get updatedAt(): Date | null | undefined {
		return this.props.updatedAt
	}

	static create(props: Optional<UserProps, 'createdAt'>, id?: UniqueEntityId) {
		const user = new User(
			{
				...props,
				createdAt: props.createdAt ?? new Date(),
			},
			id,
		)

		return user
	}
}
