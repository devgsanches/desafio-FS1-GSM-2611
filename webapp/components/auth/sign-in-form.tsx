'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { FormMessage } from '@/components/feedback/form-message'
import { PasswordField } from '@/components/form/password-field'
import { TextField } from '@/components/form/text-field'
import { Button } from '@/components/ui/button'
import { useSignIn } from '@/hooks/use-sign-in'
import { AUTH_ROUTES } from '@/lib/auth/constants'
import { applyServerErrors } from '@/lib/forms/apply-server-errors'
import { type SignInInput, signInSchema } from '@/lib/validations/auth'
import { AuthSwitchLink } from './auth-switch-link'

type SignInFormValues = z.input<typeof signInSchema>

export const SignInForm = () => {
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<SignInFormValues, unknown, SignInInput>({
		resolver: zodResolver(signInSchema),
		defaultValues: { email: '', password: '' },
	})
	const { mutate, isPending } = useSignIn()

	const submitCredentials = (credentials: SignInInput) => {
		mutate(credentials, {
			onError: (error) => applyServerErrors({ error, setError }),
		})
	}

	return (
		<form
			noValidate
			onSubmit={handleSubmit(submitCredentials)}
			className="flex w-full flex-col items-start gap-4"
		>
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
				autoComplete="current-password"
				error={errors.password?.message}
				{...register('password')}
			/>
			<FormMessage message={errors.root?.server?.message} />
			<Button
				type="submit"
				disabled={isPending}
				aria-busy={isPending}
				className="w-full"
			>
				Entrar
			</Button>
			<AuthSwitchLink
				question="Não tem conta?"
				label="Cadastre-se"
				href={AUTH_ROUTES.signUp}
			/>
		</form>
	)
}
