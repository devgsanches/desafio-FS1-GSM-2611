import type { ComponentProps } from 'react'
import { Icon } from '@/components/icon'
import { cn } from '@/lib/utils'

interface NativeSelectProps extends ComponentProps<'select'> {
	wrapperClassName?: string
}

const NativeSelect = ({
	className,
	wrapperClassName,
	...props
}: NativeSelectProps) => {
	return (
		<div
			data-slot="native-select-wrapper"
			className={cn('relative flex h-9 shrink-0', wrapperClassName)}
		>
			<select
				data-slot="native-select"
				className={cn(
					'h-9 min-h-9 cursor-pointer appearance-none rounded-xl border border-input bg-neutral-50 py-2 pr-8 pl-3 text-body-02 text-text-dark outline-none transition-colors focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-60 data-[placeholder=true]:text-muted-foreground',
					className,
				)}
				{...props}
			/>
			<Icon
				name="chevrons-up-down"
				className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
			/>
		</div>
	)
}

const NativeSelectOption = (props: ComponentProps<'option'>) => {
	return <option data-slot="native-select-option" {...props} />
}

export { NativeSelect, NativeSelectOption }
