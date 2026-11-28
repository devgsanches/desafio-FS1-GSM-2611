import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const Card = ({ className, ...props }: ComponentProps<'section'>) => {
	return (
		<section
			data-slot="card"
			className={cn(
				'flex w-full flex-col items-start rounded-xl border border-border-regular bg-card p-6 text-card-foreground shadow-xs',
				className,
			)}
			{...props}
		/>
	)
}

export { Card }
