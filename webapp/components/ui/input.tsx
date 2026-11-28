import { Input as InputPrimitive } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const Input = ({ className, ...props }: ComponentProps<'input'>) => {
	return (
		<InputPrimitive
			data-slot="input"
			className={cn(
				'h-full min-w-0 flex-1 bg-transparent text-body-02 text-text-dark outline-none placeholder:text-muted-foreground',
				className,
			)}
			{...props}
		/>
	)
}

export { Input }
