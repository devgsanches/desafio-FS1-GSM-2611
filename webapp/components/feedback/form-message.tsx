import { FieldError } from '@/components/ui/field'

interface FormMessageProps {
	message?: string
}

export const FormMessage = ({ message }: FormMessageProps) => (
	<FieldError className="text-center">{message}</FieldError>
)
