import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatusMessageProps {
	message: string
	isError?: boolean
}

export const StatusMessage = ({
	message,
	isError = false,
}: StatusMessageProps) => {
	return (
		<Card>
			<p
				role={isError ? 'alert' : 'status'}
				className={cn(
					'w-full text-center text-body-01',
					isError ? 'text-destructive' : 'text-muted-foreground',
				)}
			>
				{message}
			</p>
		</Card>
	)
}
