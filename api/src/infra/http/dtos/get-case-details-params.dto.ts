import { ApiProperty } from '@nestjs/swagger'
import { Matches } from 'class-validator'
import { CNJ_NUMBER_REGEX } from '@/domain/communications/enterprise/entities/value-objects/case-number'

export class GetCaseDetailsParamsDTO {
	@ApiProperty({
		description: 'CNJ case number, with or without mask',
		example: '5449024-33.2021.8.12.0119',
	})
	@Matches(CNJ_NUMBER_REGEX, {
		message: 'numero must be a valid CNJ number',
	})
	numero: string
}
