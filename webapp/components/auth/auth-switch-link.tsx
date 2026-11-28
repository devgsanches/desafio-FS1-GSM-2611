import Link from 'next/link'

interface AuthSwitchLinkProps {
	question: string
	label: string
	href: string
}

export const AuthSwitchLink = ({
	question,
	label,
	href,
}: AuthSwitchLinkProps) => {
	return (
		<p className="w-full text-center text-body-02 text-text-dark">
			{`${question} `}
			<Link
				href={href}
				className="rounded-sm text-feedback-blue-500 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-secondary-900"
			>
				{label}
			</Link>
		</p>
	)
}
