import { Icon } from '@/components/icon'
import { Badge } from '@/components/ui/badge'

const BADGE_ICON_SIZE = 12

export const BecameFinalBadge = () => (
	<Badge>
		<Icon name="circle-alert" size={BADGE_ICON_SIZE} />
		Transitou em julgado
	</Badge>
)
