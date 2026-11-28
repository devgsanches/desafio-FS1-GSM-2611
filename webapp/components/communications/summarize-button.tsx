import { Icon } from '@/components/icon'
import { Button } from '@/components/ui/button'

const SPARKLES_ICON_SIZE = 12

interface SummarizeButtonProps {
	onClick: () => void
}

export const SummarizeButton = ({ onClick }: SummarizeButtonProps) => {
	return (
		<Button variant="outline" size="sm" onClick={onClick}>
			<Icon name="sparkles" size={SPARKLES_ICON_SIZE} />
			Resumir
		</Button>
	)
}
