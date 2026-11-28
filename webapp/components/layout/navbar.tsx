'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type ReactNode, Suspense } from 'react'
import { Icon } from '@/components/icon'
import { Button } from '@/components/ui/button'
import { APP_ROUTES } from '@/lib/communications/constants'
import { AppLogo } from './app-logo'
import { UserMenu } from './user-menu'

const SIJ_ROUTE_PREFIX = '/processos/'

interface NavbarProps {
	isSidebarOpen: boolean
	onToggleSidebar: () => void
}

const SijRouteOnly = ({ children }: { children: ReactNode }) => {
	const pathname = usePathname()

	return pathname.startsWith(SIJ_ROUTE_PREFIX) ? children : null
}

const SijSlot = ({ children }: { children: ReactNode }) => (
	<Suspense fallback={null}>
		<SijRouteOnly>{children}</SijRouteOnly>
	</Suspense>
)

export const Navbar = ({ isSidebarOpen, onToggleSidebar }: NavbarProps) => (
	<header className="sticky top-0 z-20 flex h-16 w-full items-start justify-between border-b border-border-regular bg-neutral-50 p-4">
		<div className="flex items-center gap-2">
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={isSidebarOpen ? 'Recolher menu' : 'Expandir menu'}
				aria-expanded={isSidebarOpen}
				onClick={onToggleSidebar}
			>
				<Icon name="panel-right" />
			</Button>
			<Link
				href={APP_ROUTES.communications}
				className="hidden items-center gap-2 rounded-xl md:flex outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-900"
			>
				<AppLogo />
				<SijSlot>
					<span className="flex items-center justify-center rounded-xl bg-brand-secondary-900 px-2 py-1 text-body-02 font-bold text-text-light">
						SIJ
					</span>
				</SijSlot>
			</Link>
		</div>
		<div className="flex items-center gap-2">
			<SijSlot>
				<Button variant="ghost" size="icon-sm" aria-label="Notificações">
					<Icon name="bell" />
				</Button>
			</SijSlot>
			<UserMenu />
		</div>
	</header>
)
