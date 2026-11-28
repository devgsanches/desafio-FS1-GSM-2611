import type { ComponentProps } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const Field = ({ className, ...props }: ComponentProps<'div'>) => {
	return (
		<div
			data-slot="field"
			className={cn('flex w-full flex-col items-start gap-2', className)}
			{...props}
		/>
	)
}

const FieldLabel = ({ className, ...props }: ComponentProps<typeof Label>) => {
	return (
		<Label
			data-slot="field-label"
			className={cn('w-full text-body-01 text-text-dark', className)}
			{...props}
		/>
	)
}

const FieldDescription = ({ className, ...props }: ComponentProps<'p'>) => {
	return (
		<p
			data-slot="field-description"
			className={cn('w-full text-body-02 text-muted-foreground', className)}
			{...props}
		/>
	)
}

const FieldError = ({ className, children, ...props }: ComponentProps<'p'>) => {
	if (!children) return null

	return (
		<p
			role="alert"
			data-slot="field-error"
			className={cn('w-full text-body-02 text-destructive', className)}
			{...props}
		>
			{children}
		</p>
	)
}

export { Field, FieldDescription, FieldError, FieldLabel }
