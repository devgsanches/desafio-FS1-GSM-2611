import { Pole } from '@generated/prisma/enums'
import { ValueObject } from '@/core/entities/value-object'

export interface RecipientProps {
	name: string
	pole: Pole
}

export class Recipient extends ValueObject<RecipientProps> {
	get name() {
		return this.props.name
	}

	get pole() {
		return this.props.pole
	}

	static create(props: RecipientProps) {
		return new Recipient(props)
	}
}
