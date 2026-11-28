import { User } from '@/domain/communications/enterprise/entities/User'

// biome-ignore lint/complexity/noStaticOnlyClass: mapper utilitário com métodos estáticos
export class UserPresenter {
	static toHTTP(user: User) {
		return {
			id: user.id.toString(),
			name: user.name,
			email: user.email,
			created_at: user.createdAt,
			updated_at: user.updatedAt,
		}
	}
}
