'use client'

import { isAxiosError } from 'axios'
import { useState } from 'react'
import { EmptyState } from '@/components/feedback/empty-state'
import { StatusMessage } from '@/components/feedback/status-message'
import { PaginationBar } from '@/components/layout/pagination-bar'
import { Card } from '@/components/ui/card'
import { useCommunicationFilters } from '@/hooks/use-communication-filters'
import { useCommunications } from '@/hooks/use-communications'
import {
	COMMUNICATION_FILTER_PARAMS,
	COMMUNICATION_MESSAGES,
} from '@/lib/communications/constants'
import { HTTP_STATUS } from '@/lib/http/http-status'
import { CommunicationCard } from './communication-card'
import { CommunicationFilters } from './communication-filters'
import { CommunicationsSkeleton } from './communications-skeleton'
import { SummaryDialog } from './summary-dialog'

const getErrorMessage = (error: unknown) =>
	isAxiosError(error) && error.response?.status === HTTP_STATUS.badRequest
		? COMMUNICATION_MESSAGES.invalidFilters
		: COMMUNICATION_MESSAGES.error

export const CommunicationsView = () => {
	const { filters, rawCaseNumber, updateFilters } = useCommunicationFilters()
	const { data, error, isPending, isError, isPlaceholderData } =
		useCommunications(filters)
	const [isSummaryOpen, setIsSummaryOpen] = useState(false)

	const changePage = (page: number) => {
		updateFilters({ [COMMUNICATION_FILTER_PARAMS.page]: String(page) })
		window.scrollTo({ top: 0, behavior: 'smooth' })
	}

	const renderResults = () => {
		if (isError || !data)
			return <StatusMessage message={getErrorMessage(error)} isError />
		if (data.communications.length === 0) {
			return (
				<EmptyState
					title={COMMUNICATION_MESSAGES.empty}
					description={COMMUNICATION_MESSAGES.emptyDescription}
				/>
			)
		}

		return (
			<>
				<div
					aria-busy={isPlaceholderData}
					className={`flex w-full flex-col gap-4 transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}
				>
					{data.communications.map((communication) => (
						<CommunicationCard
							key={communication.id}
							communication={communication}
							onSummarize={() => setIsSummaryOpen(true)}
						/>
					))}
				</div>
				<PaginationBar
					page={data.meta.page}
					totalPages={data.meta.totalPages}
					onPageChange={changePage}
					disabled={isPlaceholderData}
				/>
			</>
		)
	}

	if (isPending) return <CommunicationsSkeleton />

	return (
		<div className="flex w-full flex-col items-start gap-4 p-6">
			<Card>
				<div className="flex w-full flex-col items-start gap-2">
					<h1 className="w-full text-heading-06 font-bold text-text-dark">
						Comunicações
					</h1>
					<p className="w-full text-body-01 text-text-dark">
						Acompanhe as comunicações processuais obtidas do Diário de Justiça
						Eletrônico Nacional, organizadas e salvas automaticamente para sua
						consulta.
					</p>
				</div>
			</Card>
			<CommunicationFilters
				filters={filters}
				rawCaseNumber={rawCaseNumber}
				onChange={updateFilters}
			/>
			{renderResults()}
			<SummaryDialog
				isOpen={isSummaryOpen}
				onClose={() => setIsSummaryOpen(false)}
			/>
		</div>
	)
}
