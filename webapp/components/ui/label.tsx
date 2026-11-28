import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const Label = ({ className, ...props }: ComponentProps<'label'>) => {
	return (
		// biome-ignore lint/a11y/noLabelWithoutControl: o htmlFor é repassado por quem usa o componente
		<label data-slot="label" className={cn(className)} {...props} />
	)
}

export { Label }
