import { type ComponentProps, type ReactNode, useId } from 'react'
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from '@/components/ui/field'
import { InputGroup, InputGroupInput } from '@/components/ui/input-group'

interface TextFieldProps extends ComponentProps<'input'> {
	label: string
	hint?: string
	error?: string
	endAdornment?: ReactNode
}

export const TextField = ({
	label,
	hint,
	error,
	endAdornment,
	id,
	...inputProps
}: TextFieldProps) => {
	const generatedId = useId()
	const inputId = id ?? generatedId
	const messageId = `${inputId}-message`
	const hasMessage = Boolean(error ?? hint)

	return (
		<Field>
			<FieldLabel htmlFor={inputId}>{label}</FieldLabel>
			<InputGroup isInvalid={Boolean(error)}>
				<InputGroupInput
					id={inputId}
					aria-invalid={Boolean(error)}
					aria-describedby={hasMessage ? messageId : undefined}
					{...inputProps}
				/>
				{endAdornment}
			</InputGroup>
			{error ? (
				<FieldError id={messageId}>{error}</FieldError>
			) : (
				hint && <FieldDescription id={messageId}>{hint}</FieldDescription>
			)}
		</Field>
	)
}
