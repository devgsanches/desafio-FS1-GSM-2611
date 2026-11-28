'use client'

import { Icon } from '@/components/icon'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSignOut } from '@/hooks/use-sign-out'
import { useUserProfile } from '@/hooks/use-user-profile'
import { getInitials } from '@/lib/formatters/user'

const AVATAR_SIZE = 32
const MENU_OFFSET = 8

export const UserMenu = () => {
	const { mutate: signOut, isPending } = useSignOut()
	const { data: profile } = useUserProfile()

	const userName = profile?.user.name
	const initials = userName ? getInitials(userName) : ''

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				aria-label={
					userName ? `Menu do usuário: ${userName}` : 'Menu do usuário'
				}
				title={userName}
				className="flex cursor-pointer items-center gap-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<span className="relative flex size-8 items-center justify-center overflow-clip">
					<Icon name="avatar" size={AVATAR_SIZE} className="absolute inset-0" />
					{initials ? (
						<span
							aria-hidden
							className="relative text-body-02 font-semibold text-text-dark"
						>
							{initials}
						</span>
					) : (
						<Icon name="user" className="relative" />
					)}
				</span>
				<Icon name="chevron-down" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" sideOffset={MENU_OFFSET}>
				<DropdownMenuItem disabled={isPending} onClick={() => signOut()}>
					Sair
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
