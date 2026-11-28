'use client'

import { format, isBefore } from 'date-fns'
import { ptBR as dateFnsPtBR } from 'date-fns/locale'
import { useRef, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { ptBR } from 'react-day-picker/locale/pt-BR'
import { Icon } from '@/components/icon'
import { CALENDAR_PENDING_MODIFIER, Calendar } from '@/components/ui/calendar'
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover'
import { capitalize, formatLocalDate } from '@/lib/formatters/date'
import { cn } from '@/lib/utils'

const VISIBLE_MONTHS = 2
const CLEAR_ICON_SIZE = 12
const POPOVER_OFFSET = 4

type SelectionPhase = 'start' | 'end'

interface DateRangePickerProps {
	label: string
	placeholder: string
	value: DateRange | undefined
	onChange: (range: DateRange | undefined) => void
	className?: string
}

const formatRangeLabel = (range: DateRange | undefined) => {
	if (!range?.from) return undefined
	if (!range.to) return `${formatLocalDate(range.from)} - ...`

	return `${formatLocalDate(range.from)} - ${formatLocalDate(range.to)}`
}

export const DateRangePicker = ({
	label,
	placeholder,
	value,
	onChange,
	className,
}: DateRangePickerProps) => {
	const [isOpen, setIsOpen] = useState(false)
	const [draft, setDraft] = useState<DateRange | undefined>(value)
	const [phase, setPhase] = useState<SelectionPhase>('start')
	const anchorRef = useRef<HTMLDivElement>(null)

	const commitAndClose = (range: DateRange | undefined) => {
		setIsOpen(false)
		setPhase('start')
		onChange(range)
	}

	const changeOpen = (open: boolean) => {
		if (!open) {
			commitAndClose(draft)
			return
		}

		setDraft(value)
		setPhase('start')
		setIsOpen(true)
	}

	const selectDay = (_range: DateRange | undefined, clickedDay: Date) => {
		if (phase === 'start' || !draft?.from) {
			setDraft({ from: clickedDay, to: undefined })
			setPhase('end')
			return
		}

		const range = isBefore(clickedDay, draft.from)
			? { from: clickedDay, to: draft.from }
			: { from: draft.from, to: clickedDay }

		setDraft(range)
		commitAndClose(range)
	}

	const clearRange = () => {
		setDraft(undefined)
		commitAndClose(undefined)
	}

	const rangeLabel = formatRangeLabel(isOpen ? draft : value)

	return (
		<Popover open={isOpen} onOpenChange={changeOpen}>
			<div
				ref={anchorRef}
				className={cn(
					'flex h-9 min-h-9 shrink-0 items-center gap-2 overflow-clip rounded-xl border border-input bg-neutral-50 px-3 py-2 transition-colors focus-within:border-ring',
					className,
				)}
			>
				<PopoverTrigger
					aria-label={rangeLabel ? `${label}: ${rangeLabel}` : label}
					className="flex flex-1 cursor-pointer items-center gap-2 outline-none"
				>
					<span className="flex size-5 shrink-0 items-center justify-center">
						<Icon name="calendar" />
					</span>
					<span
						className={cn(
							'text-body-02 whitespace-nowrap',
							rangeLabel ? 'text-text-dark' : 'text-muted-foreground',
						)}
					>
						{rangeLabel ?? placeholder}
					</span>
				</PopoverTrigger>
				{value?.from && (
					<button
						type="button"
						aria-label="Limpar período"
						onClick={clearRange}
						className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<Icon name="x" size={CLEAR_ICON_SIZE} />
					</button>
				)}
			</div>
			<PopoverContent
				aria-label={label}
				anchor={anchorRef}
				initialFocus={(openType) => openType === 'keyboard'}
				align="end"
				sideOffset={POPOVER_OFFSET}
			>
				<Calendar
					mode="range"
					locale={ptBR}
					numberOfMonths={VISIBLE_MONTHS}
					defaultMonth={draft?.from ?? new Date()}
					selected={draft}
					onSelect={selectDay}
					modifiers={{
						[CALENDAR_PENDING_MODIFIER]:
							draft?.from && !draft.to ? draft.from : false,
					}}
					formatters={{
						formatCaption: (month) =>
							capitalize(format(month, 'LLLL yyyy', { locale: dateFnsPtBR })),
						formatWeekdayName: (weekday) =>
							capitalize(format(weekday, 'EEEEEE', { locale: dateFnsPtBR })),
					}}
				/>
			</PopoverContent>
		</Popover>
	)
}
