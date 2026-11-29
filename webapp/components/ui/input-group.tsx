'use client'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface InputGroupProps extends ComponentProps<'div'> {
	isInvalid?: boolean
}

const InputGroup = ({
	className,
	isInvalid = false,
	...props
}: InputGroupProps) => {
	return (
		<div
			data-slot="input-group"
			data-invalid={isInvalid}
			className={cn(
				'flex h-9 min-h-9 w-full items-center gap-2 overflow-clip rounded-xl border border-input bg-neutral-50 px-2.75 py-2 transition-colors focus-within:border-ring data-[invalid=true]:border-destructive data-[invalid=true]:focus-within:border-destructive',
				className,
			)}
			{...props}
		/>
	)
}

const InputGroupAddon = ({ className, ...props }: ComponentProps<'span'>) => {
	return (
		<span
			data-slot="input-group-addon"
			className={cn(
				'flex size-5 shrink-0 items-center justify-center',
				className,
			)}
			{...props}
		/>
	)
}

const InputGroupButton = ({
	className,
	type = 'button',
	...props
}: ButtonPrimitive.Props) => {
	return (
		<ButtonPrimitive
			type={type}
			data-slot="input-group-button"
			className={cn(
				'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring',
				className,
			)}
			{...props}
		/>
	)
}

const InputGroupInput = (props: ComponentProps<typeof Input>) => {
	return <Input data-slot="input-group-control" {...props} />
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput }
