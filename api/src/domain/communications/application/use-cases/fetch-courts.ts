import { Injectable } from '@nestjs/common'
import { type Either, right } from '@/core/either'
import { Court } from '../../enterprise/entities/court'
import { CourtsRepository } from '../repositories/courts-repository'

type FetchCourtsOutput = Either<
	never,
	{
		courts: Court[]
	}
>

@Injectable()
export class FetchCourtsUseCase {
	constructor(private courtsRepository: CourtsRepository) {}

	async execute(): Promise<FetchCourtsOutput> {
		const courts = await this.courtsRepository.findMany()

		return right({ courts })
	}
}
