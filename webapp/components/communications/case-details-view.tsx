'use client'

import { isAxiosError } from 'axios'
import Link from 'next/link'
import {
	useParams,
	usePathname,
	useRouter,
	useSearchParams,
} from 'next/navigation'
import { useState } from 'react'
import { StatusMessage } from '@/components/feedback/status-message'
import { Icon } from '@/components/icon'
import { PaginationBar } from '@/components/layout/pagination-bar'
import { useCaseDetails } from '@/hooks/use-case-details'
import {
	APP_ROUTES,
	COMMUNICATION_FILTER_PARAMS,
	COMMUNICATION_MESSAGES,
} from '@/lib/communications/constants'
import {
	isValidCaseNumber,
	parsePage,
} from '@/lib/communications/search-params'
import { HTTP_STATUS } from '@/lib/http/http-status'
import type { Communication } from '@/lib/types/communication'
import { CaseHeaderCard } from './case-header-card'
import { MovementCard } from './movement-card'
import { SummaryDialog } from './summary-dialog'

const getErrorMessage = (error: unknown) => {
	const status = isAxiosError(error) ? error.response?.status : undefined

	if (status === HTTP_STATUS.notFound)
		return COMMUNICATION_MESSAGES.caseNotFound
	if (status === HTTP_STATUS.badRequest) {
		return COMMUNICATION_MESSAGES.invalidCaseNumber
	}

	return COMMUNICATION_MESSAGES.caseError
}

const getUniqueRecipients = (communications: Communication[]) => {
	const names = communications.flatMap((communication) =>
		communication.recipients.map((recipient) => recipient.name),
	)

	return [...new Set(names)].join(', ')
}

const readCaseNumberParam = (value: string | string[] | undefined) => {
	const rawValue = Array.isArray(value) ? value[0] : value

	try {
		return rawValue ? decodeURIComponent(rawValue).trim() : ''
	} catch {
		return ''
	}
}

export const CaseDetailsView = () => {
	const params = useParams<{ numero: string }>()
	const searchParams = useSearchParams()
	const router = useRouter()
	const pathname = usePathname()
	const [isSummaryOpen, setIsSummaryOpen] = useState(false)

	const caseNumber = readCaseNumberParam(params.numero)
	const isCaseNumberValid = isValidCaseNumber(caseNumber)
	const page = parsePage(searchParams.get(COMMUNICATION_FILTER_PARAMS.page))

	const { data, error, isPending, isError, isPlaceholderData } = useCaseDetails(
		{
			caseNumber,
			page,
			enabled: isCaseNumberValid,
		},
	)

	const changePage = (nextPage: number) => {
		router.push(`${pathname}?${COMMUNICATION_FILTER_PARAMS.page}=${nextPage}`)
		window.scrollTo({ top: 0, behavior: 'smooth' })
	}

	const renderContent = () => {
		if (!isCaseNumberValid) {
			return (
				<StatusMessage
					message={COMMUNICATION_MESSAGES.invalidCaseNumber}
					isError
				/>
			)
		}
		if (isPending) {
			return <StatusMessage message={COMMUNICATION_MESSAGES.caseLoading} />
		}
		if (isError)
			return <StatusMessage message={getErrorMessage(error)} isError />

		return (
			<>
				<CaseHeaderCard
					caseSummary={data.case}
					recipients={getUniqueRecipients(data.communications)}
				/>
				{data.communications.length === 0 ? (
					<StatusMessage message={COMMUNICATION_MESSAGES.caseEmpty} />
				) : (
					<div
						aria-busy={isPlaceholderData}
						className={`flex w-full flex-col gap-4 transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}
					>
						{data.communications.map((communication) => (
							<MovementCard
								key={communication.id}
								communication={communication}
								onSummarize={() => setIsSummaryOpen(true)}
							/>
						))}
					</div>
				)}
				<PaginationBar
					page={data.meta.page}
					totalPages={data.meta.totalPages}
					onPageChange={changePage}
					disabled={isPlaceholderData}
				/>
			</>
		)
	}

	return (
		<div className="flex w-full flex-col items-start">
			<div className="flex w-full flex-col items-center gap-2 px-6 pt-4">
				<nav aria-label="Breadcrumb" className="w-full">
					<ol className="flex h-9 min-h-9 w-full items-center gap-2 px-3">
						<li>
							<Link
								href={APP_ROUTES.communications}
								className="rounded-sm text-body-02 whitespace-nowrap text-text-soft outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-secondary-900"
							>
								Diário Oficial
							</Link>
						</li>
						<li aria-hidden className="flex">
							<Icon name="chevron-right-soft" />
						</li>
						<li
							aria-current="page"
							className="text-body-02 font-bold whitespace-nowrap text-text-dark"
						>
							Detalhes do processo
						</li>
					</ol>
				</nav>
			</div>
			<div className="flex w-full flex-col items-start gap-4 p-6">
				{renderContent()}
			</div>
			<SummaryDialog
				isOpen={isSummaryOpen}
				onClose={() => setIsSummaryOpen(false)}
			/>
		</div>
	)
}
