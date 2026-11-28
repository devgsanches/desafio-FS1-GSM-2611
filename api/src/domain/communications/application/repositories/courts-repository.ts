import { Court } from '../../enterprise/entities/court'

export abstract class CourtsRepository {
	abstract findMany(): Promise<Court[]>
}
