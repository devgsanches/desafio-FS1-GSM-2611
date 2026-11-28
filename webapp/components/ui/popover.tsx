'use client'

import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '@/lib/utils'

const Popover = (props: PopoverPrimitive.Root.Props) => {
	return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

const PopoverTrigger = (props: PopoverPrimitive.Trigger.Props) => {
	return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

type PopoverContentProps = PopoverPrimitive.Popup.Props &
	Pick<
		PopoverPrimitive.Positioner.Props,
		'align' | 'alignOffset' | 'anchor' | 'side' | 'sideOffset'
	>

const PopoverContent = ({
	className,
	align = 'center',
	alignOffset = 0,
	anchor,
	side = 'bottom',
	sideOffset = 4,
	...props
}: PopoverContentProps) => {
	return (
		<PopoverPrimitive.Portal>
			<PopoverPrimitive.Positioner
				align={align}
				alignOffset={alignOffset}
				anchor={anchor}
				side={side}
				sideOffset={sideOffset}
				className="isolate z-30"
			>
				<PopoverPrimitive.Popup
					data-slot="popover-content"
					className={cn(
						'rounded-xl border border-border-regular bg-popover p-4 text-popover-foreground shadow-md outline-none',
						className,
					)}
					{...props}
				/>
			</PopoverPrimitive.Positioner>
		</PopoverPrimitive.Portal>
	)
}

export { Popover, PopoverContent, PopoverTrigger }
