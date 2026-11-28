'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { FormMessage } from '@/components/feedback/form-message'
import { PasswordField } from '@/components/form/password-field'
import { TextField } from '@/components/form/text-field'
import { Button } from '@/components/ui/button'
import { useSignUp } from '@/hooks/use-sign-up'
import { AUTH_ROUTES, MIN_PASSWORD_LENGTH } from '@/lib/auth/constants'
import { applyServerErrors } from '@/lib/forms/apply-server-errors'
import { HTTP_STATUS } from '@/lib/http/http-status'
import { type SignUpFormInput, signUpFormSchema } from '@/lib/validations/auth'
import { AuthSwitchLink } from './auth-switch-link'

type SignUpFormValues = z.input<typeof signUpFormSchema>

const PASSWORD_HINT = `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`

export const SignUpForm = () => {
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<SignUpFormValues, unknown, SignUpFormInput>({
		resolver: zodResolver(signUpFormSchema),
		defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
	})
	const { mutate, isPending } = useSignUp()

	const submitAccount = ({ name, email, password }: SignUpFormInput) => {
		mutate(
			{ name, email, password },
			{
				onError: (error) =>
					applyServerErrors({
						error,
						setError,
						fieldByStatus: { [HTTP_STATUS.conflict]: 'email' },
					}),
			},
		)
	}

	return (
		<form
			noValidate
			onSubmit={handleSubmit(submitAccount)}
			className="flex w-full flex-col items-start gap-4"
		>
			<TextField
				label="Nome completo"
				placeholder="Seu nome"
				autoComplete="name"
				error={errors.name?.message}
				{...register('name')}
			/>
			<TextField
				label="E-mail"
				type="email"
				placeholder="seu@email.com"
				autoComplete="email"
				error={errors.email?.message}
				{...register('email')}
			/>
			<PasswordField
				label="Senha"
				placeholder="*******"
				autoComplete="new-password"
				hint={PASSWORD_HINT}
				error={errors.password?.message}
				{...register('password')}
			/>
			<PasswordField
				label="Confirme sua senha"
				placeholder="*******"
				autoComplete="new-password"
				error={errors.confirmPassword?.message}
				{...register('confirmPassword')}
			/>
			<FormMessage message={errors.root?.server?.message} />
			<Button
				type="submit"
				disabled={isPending}
				aria-busy={isPending}
				className="w-full"
			>
				Criar conta
			</Button>
			<AuthSwitchLink
				question="Já tem conta?"
				label="Entrar"
				href={AUTH_ROUTES.signIn}
			/>
		</form>
	)
}
