import { AuthCard } from '@/components/auth/auth-card'
import { SignUpForm } from '@/components/auth/sign-up-form'

const SignUpPage = () => {
	return (
		<AuthCard
			title="Criar conta"
			description="Preencha os dados para se cadastrar"
		>
			<SignUpForm />
		</AuthCard>
	)
}

export default SignUpPage
