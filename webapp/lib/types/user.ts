export interface User {
	id: string
	name: string
	email: string
}

export interface UserProfile {
	user: User
}
