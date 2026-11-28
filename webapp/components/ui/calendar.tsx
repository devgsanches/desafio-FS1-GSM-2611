'use client'

import type { ComponentProps } from 'react'
import {
	type ChevronProps,
	type DayButtonProps,
	DayPicker,
} from 'react-day-picker'
import { Icon } from '@/components/icon'
import { cn } from '@/lib/utils'

export const CALENDAR_PENDING_MODIFIER = 'pending'

const NAV_BUTTON_CLASSES =
	'flex size-8 cursor-pointer items-center justify-center rounded-xl border border-border-regular outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const getSelectedCorners = (modifiers: DayButtonProps['modifiers']) => {
	const isSingleDay =
		modifiers[CALENDAR_PENDING_MODIFIER] ||
		(modifiers.range_start && modifiers.range_end)

	if (isSingleDay) return 'rounded-[5px]'
	if (modifiers.range_start) return 'rounded-l-[5px]'

	return 'rounded-r-[5px]'
}

const getDayButtonClasses = (modifiers: DayButtonProps['modifiers']) => {
	if (modifiers.outside) return 'text-text-disabled hover:bg-neutral-100'
	if (modifiers.range_middle) return 'bg-neutral-200 text-text-dark'
	if (modifiers.selected) {
		return cn(
			'bg-brand-primary-600 text-neutral-50',
			getSelectedCorners(modifiers),
		)
	}

	return 'text-text-dark hover:bg-neutral-100'
}

const CalendarChevron = ({ orientation }: ChevronProps) => (
	<Icon name={orientation === 'left' ? 'chevron-left' : 'chevron-right'} />
)

const CalendarDayButton = ({
	day: _day,
	modifiers,
	className,
	...buttonProps
}: DayButtonProps) => (
	<button
		{...buttonProps}
		data-slot="calendar-day-button"
		className={cn(
			'flex size-8 cursor-pointer items-center justify-center text-body-02 outline-none focus-visible:ring-2 focus-visible:ring-ring',
			getDayButtonClasses(modifiers),
			className,
		)}
	/>
)

const Calendar = ({
	classNames,
	components,
	showOutsideDays = true,
	...props
}: ComponentProps<typeof DayPicker>) => {
	return (
		<DayPicker
			showOutsideDays={showOutsideDays}
			classNames={{
				root: 'relative',
				months: 'flex gap-4',
				month: 'flex flex-col gap-4',
				nav: 'absolute inset-x-0 top-0 flex items-center justify-between',
				button_previous: NAV_BUTTON_CLASSES,
				button_next: NAV_BUTTON_CLASSES,
				month_caption: 'flex h-8 items-center justify-center',
				caption_label: 'text-body-02 text-text-dark',
				month_grid:
					'w-56 table-fixed border-separate border-spacing-x-0 border-spacing-y-px',
				weekday:
					'size-8 p-0 text-center text-body-03 font-normal text-muted-foreground',
				day: 'size-8 p-0 text-center',
				...classNames,
			}}
			components={{
				Chevron: CalendarChevron,
				DayButton: CalendarDayButton,
				...components,
			}}
			{...props}
		/>
	)
}

export { Calendar, CalendarDayButton }
