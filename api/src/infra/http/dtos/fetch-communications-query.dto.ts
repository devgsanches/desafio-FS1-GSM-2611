import { ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
	IsDateString,
	IsNotEmpty,
	IsOptional,
	IsString,
	Matches,
} from 'class-validator'
import { CNJ_NUMBER_REGEX } from '@/domain/communications/enterprise/entities/value-objects/case-number'
import { PaginationQueryDTO } from './pagination-query.dto'

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

export class FetchCommunicationsQueryDTO extends PaginationQueryDTO {
	@ApiPropertyOptional({
		description: 'CNJ case number, with or without mask',
		example: '5449024-33.2021.8.12.0119',
	})
	@IsOptional()
	@Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
	@IsString()
	@Matches(CNJ_NUMBER_REGEX, {
		message: 'numeroProcesso must be a valid CNJ number',
	})
	numeroProcesso?: string

	@ApiPropertyOptional({
		description: 'Court acronym',
		example: 'TJSP',
	})
	@IsOptional()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.trim().toUpperCase() : value,
	)
	@IsString()
	@IsNotEmpty()
	tribunal?: string

	@ApiPropertyOptional({
		description: 'Start availability date (YYYY-MM-DD, inclusive)',
		example: '2025-06-01',
	})
	@IsOptional()
	@Matches(DATE_REGEX, { message: 'dataInicio must be in YYYY-MM-DD format' })
	@IsDateString({ strict: true })
	dataInicio?: string

	@ApiPropertyOptional({
		description: 'End availability date (YYYY-MM-DD, inclusive)',
		example: '2025-06-30',
	})
	@IsOptional()
	@Matches(DATE_REGEX, { message: 'dataFim must be in YYYY-MM-DD format' })
	@IsDateString({ strict: true })
	dataFim?: string
}
