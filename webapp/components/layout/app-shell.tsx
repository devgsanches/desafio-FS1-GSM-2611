'use client'

import { type ReactNode, useState } from 'react'
import { Navbar } from './navbar'
import { Sidebar } from './sidebar'

interface AppShellProps {
	children: ReactNode
}

export const AppShell = ({ children }: AppShellProps) => {
	const [isSidebarOpen, setIsSidebarOpen] = useState(true)

	return (
		<div className="flex min-h-dvh w-full flex-col bg-background-grey">
			<Navbar
				isSidebarOpen={isSidebarOpen}
				onToggleSidebar={() => setIsSidebarOpen((current) => !current)}
			/>
			<div className="flex flex-1">
				{isSidebarOpen && <Sidebar />}
				<main className="flex min-w-0 flex-1 flex-col">{children}</main>
			</div>
		</div>
	)
}
