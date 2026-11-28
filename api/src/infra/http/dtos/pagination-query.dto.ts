import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsInt, IsOptional, Max, Min } from 'class-validator'
import {
	DEFAULT_PAGE_SIZE,
	MAX_PAGE_SIZE,
} from '@/domain/communications/application/use-cases/fetch-communications'

export class PaginationQueryDTO {
	@ApiPropertyOptional({
		description: 'Page number',
		default: 1,
	})
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	page?: number

	@ApiPropertyOptional({
		description: `Items per page (max ${MAX_PAGE_SIZE})`,
		default: DEFAULT_PAGE_SIZE,
	})
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(MAX_PAGE_SIZE)
	pageSize?: number
}
