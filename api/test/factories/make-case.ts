import { faker } from '@faker-js/faker'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import {
	Case,
	CaseProps,
} from '@/domain/communications/enterprise/entities/case'
import { CaseNumber } from '@/domain/communications/enterprise/entities/value-objects/case-number'

export function formatCaseNumber(digits: string) {
	return `${digits.slice(0, 7)}-${digits.slice(7, 9)}.${digits.slice(9, 13)}.${digits.slice(13, 14)}.${digits.slice(14, 16)}.${digits.slice(16)}`
}

export function makeCase(
	override: Partial<CaseProps> = {},
	id?: UniqueEntityId,
) {
	const number = override.number ?? CaseNumber.create(faker.string.numeric(20))

	const lawsuit = Case.create(
		{
			number,
			formattedNumber: formatCaseNumber(number.value),
			className: 'Procedimento comum',
			courtId: new UniqueEntityId(),
			...override,
		},
		id,
	)

	return lawsuit
}
