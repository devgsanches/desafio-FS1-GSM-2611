import type { ReactNode } from 'react'
import { AuthHero } from '@/components/auth/auth-hero'

interface AuthLayoutProps {
	children: ReactNode
}

const COMPANY_NAME = 'Juscash Administração de Pagamentos e Recebimentos SA'
const COPYRIGHT_YEAR = 2026

const AuthLayout = ({ children }: AuthLayoutProps) => {
	return (
		<div className="flex min-h-screen w-full items-center bg-background-grey lg:pl-7.25">
			<AuthHero />
			<main className="flex flex-1 flex-col items-center justify-center p-6 lg:px-24">
				<div className="flex w-full max-w-115 flex-col items-center gap-12">
					{children}
					<p className="w-full text-center text-body-02 text-text-soft">
						© {COPYRIGHT_YEAR} • {COMPANY_NAME}
					</p>
				</div>
			</main>
		</div>
	)
}

export default AuthLayout
