import type { ReactNode } from 'react'
import { AuthBrand, AuthHero } from '@/components/auth/auth-hero'

interface AuthLayoutProps {
	children: ReactNode
}

const COMPANY_NAME = 'Juscash Administração de Pagamentos e Recebimentos SA'
const COPYRIGHT_YEAR = 2026

const AuthLayout = ({ children }: AuthLayoutProps) => {
	return (
		<div className="flex min-h-screen w-full items-center bg-background-grey lg:py-6 lg:pl-6 xl:grid xl:min-h-dvh xl:grid-cols-[685fr_652fr] xl:items-stretch xl:py-5.25 xl:pl-7.25">
			<AuthHero />
			<main className="flex flex-1 flex-col items-center justify-center p-6 lg:w-123.75 lg:flex-none xl:w-auto xl:px-24">
				<AuthBrand />
				<div className="flex w-full flex-col items-center gap-12 lg:max-w-115">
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
