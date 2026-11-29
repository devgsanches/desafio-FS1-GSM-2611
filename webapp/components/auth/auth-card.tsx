import type { ReactNode } from 'react'

interface AuthCardProps {
	title: string
	description: string
	children: ReactNode
}

export const AuthCard = ({ title, description, children }: AuthCardProps) => {
	return (
		<section className="flex w-full flex-col items-start rounded-xl border border-border-regular bg-background-white p-5.75 shadow-xs">
			<div className="flex w-full flex-col items-start gap-4">
				<h1 className="w-full text-center text-heading-05 font-bold text-text-dark">
					{title}
				</h1>
				<p className="w-full text-center text-body-02 text-text-soft">
					{description}
				</p>
				{children}
			</div>
		</section>
	)
}
