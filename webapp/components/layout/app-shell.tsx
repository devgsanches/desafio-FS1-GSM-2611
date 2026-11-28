'use client'

import { type ReactNode, useState } from 'react'
import { useMediaQuery } from '@/hooks/use-media-query'
import { Navbar } from './navbar'
import { Sidebar } from './sidebar'

const MD_BREAKPOINT_QUERY = '(min-width: 48rem)'

interface AppShellProps {
	children: ReactNode
}

export const AppShell = ({ children }: AppShellProps) => {
	const isDesktop = useMediaQuery(MD_BREAKPOINT_QUERY)
	const [isSidebarOpen, setIsSidebarOpen] = useState(true)
	const [isDrawerOpen, setIsDrawerOpen] = useState(false)

	const toggleSidebar = () => {
		if (isDesktop) {
			setIsSidebarOpen((current) => !current)
			return
		}

		setIsDrawerOpen((current) => !current)
	}

	const closeDrawer = () => setIsDrawerOpen(false)

	return (
		<div className="flex min-h-dvh w-full flex-col bg-background-grey">
			<Navbar
				isSidebarOpen={isDesktop ? isSidebarOpen : isDrawerOpen}
				onToggleSidebar={toggleSidebar}
			/>
			<div className="flex flex-1">
				{isSidebarOpen && <Sidebar className="hidden md:flex" />}
				<main className="flex min-w-0 flex-1 flex-col">{children}</main>
			</div>
			{isDrawerOpen && !isDesktop && (
				<div className="md:hidden">
					<button
						type="button"
						aria-label="Fechar menu"
						onClick={closeDrawer}
						className="fixed inset-0 top-16 z-30 cursor-default bg-overlay"
					/>
					<Sidebar
						className="fixed top-16 left-0 z-40 flex"
						onNavigate={closeDrawer}
					/>
				</div>
			)}
		</div>
	)
}
