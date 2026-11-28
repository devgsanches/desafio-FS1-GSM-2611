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
		<Card className="cursor-pointer transition-shadow hover:shadow-[0_4px_3px_rgba(0,0,0,0.1),0_2px_2px_rgba(0,0,0,0.1)] has-[a:focus-visible]:shadow-[0_4px_3px_rgba(0,0,0,0.1),0_2px_2px_rgba(0,0,0,0.1)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand-secondary-900">
			<article className="relative flex w-full flex-col items-start gap-4">
				<div className="relative z-10 md:absolute md:top-0 md:right-0">
					<SummarizeButton onClick={onSummarize} />
				</div>
				<div className="flex w-full flex-col items-start gap-4 md:flex-row">
					<InfoItem icon="scale" label="Processo" className="w-full md:flex-1">
						<Link
							href={APP_ROUTES.caseDetails(communication.caseNumber)}
							className="outline-none after:absolute after:-inset-6 after:rounded-xl"
						>
							{formatCaseTitle(
								communication.formattedCaseNumber,
								communication.caseClass,
							)}
						</Link>
					</InfoItem>
					<InfoItem
						icon="calendar-sm"
						label="Data"
						className="w-full md:flex-1"
					>
						<time dateTime={communication.availabilityDate}>
							{formatApiDate(communication.availabilityDate)}
						</time>
					</InfoItem>
				</div>
				<div className="flex w-full flex-col items-start gap-4 md:flex-row">
					<InfoItem icon="gavel" label="Tribunal" className="w-full md:flex-1">
						<p className="line-clamp-3">{communication.court}</p>
					</InfoItem>
					<InfoItem
						icon="info"
						label="Tipo da comunicação"
						className="w-full md:flex-1"
					>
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
			</article>
		</Card>
	)
}
