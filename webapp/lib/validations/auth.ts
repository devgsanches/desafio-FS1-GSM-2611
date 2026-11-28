import { z } from 'zod'
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/constants'

const createRequiredString = (message: string) =>
	z.string({ error: message }).min(1, { error: message })

const emailSchema = z
	.string({ error: 'Informe um e-mail válido' })
	.trim()
	.toLowerCase()
	.pipe(z.email({ error: 'Informe um e-mail válido' }))

export const signInSchema = z.object({
	email: emailSchema,
	password: createRequiredString('Informe sua senha'),
})

export const signUpRequestSchema = z.object({
	name: z
		.string({ error: 'Informe seu nome completo' })
		.trim()
		.min(1, { error: 'Informe seu nome completo' }),
	email: emailSchema,
	password: z.string({ error: 'Informe sua senha' }).min(MIN_PASSWORD_LENGTH, {
		error: `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`,
	}),
})

export const signUpFormSchema = signUpRequestSchema
	.extend({
		confirmPassword: createRequiredString('Confirme sua senha'),
	})
	.refine((data) => data.password === data.confirmPassword, {
		error: 'As senhas não coincidem',
		path: ['confirmPassword'],
	})

export type SignInInput = z.infer<typeof signInSchema>
export type SignUpRequestInput = z.infer<typeof signUpRequestSchema>
export type SignUpFormInput = z.infer<typeof signUpFormSchema>
