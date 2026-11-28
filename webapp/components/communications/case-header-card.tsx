import { Icon, type IconName } from '@/components/icon'
import { Card } from '@/components/ui/card'
import { formatCaseTitle } from '@/lib/formatters/communication'
import type { CaseSummary } from '@/lib/types/communication'
import { BecameFinalBadge } from './became-final-badge'

interface CaseHeaderCardProps {
	caseSummary: CaseSummary
	recipients: string
}

interface CaseDetailProps {
	icon: IconName
	children: string
}

const CaseDetail = ({ icon, children }: CaseDetailProps) => (
	<div className="flex min-w-0 items-center gap-3">
		<Icon name={icon} />
		<span className="text-body-01 text-text-dark lg:truncate">{children}</span>
	</div>
)

const DetailSeparator = () => (
	<span
		aria-hidden
		className="hidden h-4.5 w-px shrink-0 bg-border-regular lg:block"
	/>
)

const formatUpdatesCount = (count: number) =>
	`${count} ${count === 1 ? 'atualização' : 'atualizações'}`

export const CaseHeaderCard = ({
	caseSummary,
	recipients,
}: CaseHeaderCardProps) => {
	return (
		<Card>
			<div className="relative flex w-full flex-col items-start gap-5">
				<h1
					className={`w-full text-heading-06 font-bold text-text-dark ${caseSummary.becameFinal ? 'lg:pr-44' : ''}`}
				>
					{formatCaseTitle(caseSummary.formattedNumber, caseSummary.class)}
				</h1>
				{caseSummary.becameFinal && (
					<div className="lg:absolute lg:top-0 lg:right-0">
						<BecameFinalBadge />
					</div>
				)}
				<div className="flex w-full flex-col items-start gap-4 lg:flex-row lg:flex-wrap lg:items-center">
					<CaseDetail icon="scale">{caseSummary.court.acronym}</CaseDetail>
					{recipients && (
						<>
							<DetailSeparator />
							<CaseDetail icon="users">{recipients}</CaseDetail>
						</>
					)}
					<DetailSeparator />
					<CaseDetail icon="history">
						{formatUpdatesCount(caseSummary.communicationsCount)}
					</CaseDetail>
				</div>
			</div>
		</Card>
	)
}
