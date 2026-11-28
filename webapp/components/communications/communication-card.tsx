import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { APP_ROUTES } from '@/lib/communications/constants'
import {
	formatCaseTitle,
	formatRecipients,
} from '@/lib/formatters/communication'
import { formatApiDate } from '@/lib/formatters/date'
import type { Communication } from '@/lib/types/communication'
import { InfoItem } from './info-item'
import { SummarizeButton } from './summarize-button'

interface CommunicationCardProps {
	communication: Communication
	onSummarize: () => void
}

export const CommunicationCard = ({
	communication,
	onSummarize,
}: CommunicationCardProps) => {
	return (
		<Card>
			<article className="relative flex w-full flex-col items-start gap-4">
				<div className="flex w-full items-start gap-4">
					<InfoItem icon="scale" label="Processo" className="flex-1">
						<Link
							href={APP_ROUTES.caseDetails(communication.caseNumber)}
							className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-secondary-900"
						>
							{formatCaseTitle(
								communication.formattedCaseNumber,
								communication.caseClass,
							)}
						</Link>
					</InfoItem>
					<InfoItem icon="calendar-sm" label="Data" className="flex-1">
						<time dateTime={communication.availabilityDate}>
							{formatApiDate(communication.availabilityDate)}
						</time>
					</InfoItem>
				</div>
				<div className="flex w-full items-start gap-4">
					<InfoItem icon="gavel" label="Tribunal" className="flex-1">
						<p className="line-clamp-3">{communication.court}</p>
					</InfoItem>
					<InfoItem icon="info" label="Tipo da comunicação" className="flex-1">
						<p className="line-clamp-3">{communication.type}</p>
					</InfoItem>
				</div>
				<InfoItem icon="users" label="Destinatários" className="w-full">
					<p className="line-clamp-3">
						{formatRecipients(communication.recipients)}
					</p>
				</InfoItem>
				<InfoItem
					icon="file-text"
					label="Conteúdo"
					isSpacious
					className="w-full"
				>
					<p className="line-clamp-3 whitespace-pre-line">
						{communication.text}
					</p>
				</InfoItem>
				<div className="absolute top-0 right-0">
					<SummarizeButton onClick={onSummarize} />
				</div>
			</article>
		</Card>
	)
}
