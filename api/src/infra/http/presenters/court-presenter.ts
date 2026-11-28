import { Court } from '@/domain/communications/enterprise/entities/court'

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class CourtPresenter {
	static toHTTPList(courts: Court[]) {
		return {
			courts: courts.map((court) => ({
				id: court.id.toString(),
				acronym: court.acronym,
				name: court.name,
			})),
		}
	}
}
