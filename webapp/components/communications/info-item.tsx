import type { ReactNode } from 'react'
import { Icon, type IconName } from '@/components/icon'

interface InfoItemProps {
	icon: IconName
	label: string
	children: ReactNode
	isSpacious?: boolean
	className?: string
}

export const InfoItem = ({
	icon,
	label,
	children,
	isSpacious = false,
	className,
}: InfoItemProps) => {
	const gap = isSpacious ? 'gap-2' : 'gap-1'

	return (
		<div
			className={`flex min-w-px flex-col items-start ${gap} ${className ?? ''}`}
		>
			<div className={`flex w-full items-start ${gap}`}>
				<Icon name={icon} />
				<span className="min-w-px flex-1 text-body-02 font-bold text-text-soft">
					{label}
				</span>
			</div>
			<div className="w-full text-body-01 text-text-dark">{children}</div>
		</div>
	)
}
