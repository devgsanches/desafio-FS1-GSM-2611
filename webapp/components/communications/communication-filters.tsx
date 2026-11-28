'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { DateRangePicker } from '@/components/form/date-range-picker'
import { SearchField } from '@/components/form/search-field'
import { Card } from '@/components/ui/card'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { FilterUpdates } from '@/hooks/use-communication-filters'
import { useCourts } from '@/hooks/use-courts'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { COMMUNICATION_FILTER_PARAMS } from '@/lib/communications/constants'
import { isValidCaseNumber } from '@/lib/communications/search-params'
import { parseQueryDate, toQueryDate } from '@/lib/formatters/date'
import type { CommunicationFilters as Filters } from '@/services/fetch-communications-service'

const SEARCH_DEBOUNCE_IN_MS = 400

interface CommunicationFiltersProps {
	filters: Filters
	rawCaseNumber: string
	onChange: (updates: FilterUpdates) => void
}

export const CommunicationFilters = ({
	filters,
	rawCaseNumber,
	onChange,
}: CommunicationFiltersProps) => {
	const [caseNumberInput, setCaseNumberInput] = useState(rawCaseNumber)
	const debouncedCaseNumber = useDebouncedValue(
		caseNumberInput.trim(),
		SEARCH_DEBOUNCE_IN_MS,
	)
	const { data: courtList } = useCourts()

	const isCaseNumberInvalid =
		debouncedCaseNumber !== '' && !isValidCaseNumber(debouncedCaseNumber)

	const applyCaseNumber = useEffectEvent((caseNumber: string) => {
		const isUnchanged = caseNumber === (filters.caseNumber ?? '')
		if (isUnchanged || !(caseNumber === '' || isValidCaseNumber(caseNumber))) {
			return
		}

		onChange({
			[COMMUNICATION_FILTER_PARAMS.caseNumber]: caseNumber || undefined,
		})
	})

	useEffect(() => {
		applyCaseNumber(debouncedCaseNumber)
	}, [debouncedCaseNumber])

	const courts = courtList?.courts ?? []
	const selectedCourt = filters.court ?? ''

	const dateRange: DateRange | undefined = filters.startDate
		? {
				from: parseQueryDate(filters.startDate),
				to: parseQueryDate(filters.endDate),
			}
		: undefined

	const changeDateRange = (range: DateRange | undefined) => {
		onChange({
			[COMMUNICATION_FILTER_PARAMS.startDate]: range?.from
				? toQueryDate(range.from)
				: undefined,
			[COMMUNICATION_FILTER_PARAMS.endDate]: range?.to
				? toQueryDate(range.to)
				: undefined,
		})
	}

	return (
		<Card>
			<search className="flex w-full flex-col gap-4 lg:flex-row lg:items-center">
				<SearchField
					label="Buscar por número do processo"
					placeholder="Buscar por número do processo"
					value={caseNumberInput}
					isInvalid={isCaseNumberInvalid}
					title={
						isCaseNumberInvalid
							? 'Informe o número completo do processo (CNJ)'
							: undefined
					}
					onChange={(event) => setCaseNumberInput(event.target.value)}
					className="w-full lg:w-auto lg:min-w-64 lg:flex-1"
				/>
				<NativeSelect
					aria-label="Tribunal"
					wrapperClassName="w-full lg:w-auto"
					className="w-full"
					value={selectedCourt}
					data-placeholder={!selectedCourt}
					onChange={(event) =>
						onChange({
							[COMMUNICATION_FILTER_PARAMS.court]:
								event.target.value || undefined,
						})
					}
				>
					<NativeSelectOption value="">
						Selecione um tribunal
					</NativeSelectOption>
					{courts.map((court) => (
						<NativeSelectOption
							key={court.id}
							value={court.acronym}
							className="text-text-dark"
						>
							{court.acronym}
						</NativeSelectOption>
					))}
				</NativeSelect>
				<DateRangePicker
					label="Período"
					placeholder="Data inicial - Data final"
					value={dateRange}
					onChange={changeDateRange}
					className="w-full lg:w-auto"
				/>
			</search>
		</Card>
	)
}
