import { AuthCard } from '@/components/auth/auth-card'
import { SignInForm } from '@/components/auth/sign-in-form'

const SignInPage = () => {
	return (
		<AuthCard
			title="Bem-vindo de volta"
			description="Acesse sua conta para continuar"
		>
			<SignInForm />
		</AuthCard>
	)
}

export default SignInPage
