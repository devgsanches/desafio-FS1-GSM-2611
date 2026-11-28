'use client'

import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cn } from '@/lib/utils'

const DropdownMenu = (props: MenuPrimitive.Root.Props) => {
	return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

const DropdownMenuTrigger = (props: MenuPrimitive.Trigger.Props) => {
	return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

type DropdownMenuContentProps = MenuPrimitive.Popup.Props &
	Pick<
		MenuPrimitive.Positioner.Props,
		'align' | 'alignOffset' | 'side' | 'sideOffset'
	>

const DropdownMenuContent = ({
	align = 'start',
	alignOffset = 0,
	side = 'bottom',
	sideOffset = 4,
	className,
	...props
}: DropdownMenuContentProps) => {
	return (
		<MenuPrimitive.Portal>
			<MenuPrimitive.Positioner
				className="isolate z-30 outline-none"
				align={align}
				alignOffset={alignOffset}
				side={side}
				sideOffset={sideOffset}
			>
				<MenuPrimitive.Popup
					data-slot="dropdown-menu-content"
					className={cn(
						'flex min-w-32 flex-col rounded-xl border border-border-regular bg-popover p-1 text-popover-foreground shadow-md outline-none',
						className,
					)}
					{...props}
				/>
			</MenuPrimitive.Positioner>
		</MenuPrimitive.Portal>
	)
}

const DropdownMenuItem = ({
	className,
	...props
}: MenuPrimitive.Item.Props) => {
	return (
		<MenuPrimitive.Item
			data-slot="dropdown-menu-item"
			className={cn(
				'flex min-h-8 cursor-pointer items-center rounded-lg px-3 py-1 text-left text-body-02 text-text-dark outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-accent',
				className,
			)}
			{...props}
		/>
	)
}

export {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
}
