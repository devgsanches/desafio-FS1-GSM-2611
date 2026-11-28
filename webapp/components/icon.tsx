import Image from 'next/image'

export type IconName =
	| 'avatar'
	| 'bell'
	| 'calendar'
	| 'calendar-sm'
	| 'chevron-down'
	| 'chevron-left'
	| 'chevron-left-sm'
	| 'chevron-right'
	| 'chevron-right-sm'
	| 'chevron-right-soft'
	| 'chevrons-up-down'
	| 'circle-alert'
	| 'eye'
	| 'file-text'
	| 'gavel'
	| 'history'
	| 'house'
	| 'info'
	| 'panel-right'
	| 'scale'
	| 'search'
	| 'search-lg'
	| 'send'
	| 'sparkles'
	| 'user'
	| 'users'
	| 'x'

const DEFAULT_ICON_SIZE = 16

interface IconProps {
	name: IconName
	size?: number
	className?: string
}

export const Icon = ({
	name,
	size = DEFAULT_ICON_SIZE,
	className,
}: IconProps) => {
	return (
		<Image
			src={`/icons/${name}.svg`}
			alt=""
			aria-hidden
			width={size}
			height={size}
			className={`shrink-0 ${className ?? ''}`}
		/>
	)
}
