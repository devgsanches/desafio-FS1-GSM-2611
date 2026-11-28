'use client'

import { type ComponentProps, useState } from 'react'
import { Icon } from '@/components/icon'
import { InputGroupButton } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'
import { TextField } from './text-field'

interface PasswordFieldProps
	extends Omit<ComponentProps<typeof TextField>, 'type' | 'endAdornment'> {}

export const PasswordField = (props: PasswordFieldProps) => {
	const [isVisible, setIsVisible] = useState(false)

	const toggleVisibility = () => setIsVisible((current) => !current)

	return (
		<TextField
			{...props}
			type={isVisible ? 'text' : 'password'}
			endAdornment={
				<InputGroupButton
					onClick={toggleVisibility}
					aria-label={isVisible ? 'Ocultar senha' : 'Mostrar senha'}
					aria-pressed={isVisible}
					className={cn(isVisible && 'opacity-50')}
				>
					<Icon name="eye" />
				</InputGroupButton>
			}
		/>
	)
}
