import type { ComponentProps } from 'react'
import { Icon } from '@/components/icon'
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from '@/components/ui/input-group'

interface SearchFieldProps extends Omit<ComponentProps<'input'>, 'type'> {
	label: string
	isInvalid?: boolean
}

export const SearchField = ({
	label,
	isInvalid = false,
	className,
	...inputProps
}: SearchFieldProps) => {
	return (
		<InputGroup isInvalid={isInvalid} className={className}>
			<InputGroupAddon>
				<Icon name="search" />
			</InputGroupAddon>
			<InputGroupInput
				type="search"
				aria-label={label}
				aria-invalid={isInvalid}
				{...inputProps}
			/>
		</InputGroup>
	)
}
