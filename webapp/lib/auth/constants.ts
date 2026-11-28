const SECONDS_IN_A_DAY = 60 * 60 * 24
const DEFAULT_SESSION_DAYS = 7

export const SESSION_COOKIE_NAME = 'access_token'
export const DEFAULT_SESSION_MAX_AGE_IN_SECONDS =
	SECONDS_IN_A_DAY * DEFAULT_SESSION_DAYS

export const MIN_PASSWORD_LENGTH = 8

export const AUTH_ROUTES = {
	signIn: '/sign-in',
	signUp: '/sign-up',
	home: '/',
} as const

export const AUTH_ERROR_MESSAGES = {
	invalidCredentials: 'E-mail ou senha inválidos',
	emailAlreadyExists: 'E-mail já cadastrado',
	invalidData: 'Dados inválidos',
	sessionExpired: 'Sessão expirada. Entre novamente.',
	serviceUnavailable: 'Serviço indisponível. Tente novamente em instantes.',
	unexpected: 'Ocorreu um erro inesperado. Tente novamente.',
} as const
