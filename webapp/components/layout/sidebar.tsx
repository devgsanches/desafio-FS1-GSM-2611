import Link from 'next/link'
import { Icon } from '@/components/icon'
import { APP_ROUTES } from '@/lib/communications/constants'
import { cn } from '@/lib/utils'

const ITEM_CLASSES =
	'flex h-9 w-10 items-center justify-center rounded-[6px] px-3 py-1 outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-900'

interface SidebarProps {
	className?: string
	onNavigate?: () => void
}

export const Sidebar = ({ className, onNavigate }: SidebarProps) => {
	return (
		<nav
			aria-label="Menu principal"
			className={cn(
				'sticky top-16 h-[calc(100dvh-4rem)] shrink-0 flex-col items-center border-r border-border-regular bg-neutral-50 px-4 py-2',
				className,
			)}
		>
			<Link
				href={APP_ROUTES.communications}
				aria-label="Comunicações"
				aria-current="page"
				onClick={onNavigate}
				className={`${ITEM_CLASSES} bg-neutral-100`}
			>
				<Icon name="house" />
			</Link>
			<button
				type="button"
				aria-label="Envios (em breve)"
				title="Em breve"
				disabled
				className={`${ITEM_CLASSES} cursor-not-allowed`}
			>
				<Icon name="send" />
			</button>
		</nav>
	)
}
