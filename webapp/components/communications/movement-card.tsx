import { Card } from '@/components/ui/card'
import { BECAME_FINAL_TERM } from '@/lib/communications/constants'
import { formatRecipients } from '@/lib/formatters/communication'
import { formatApiDate } from '@/lib/formatters/date'
import type { Communication } from '@/lib/types/communication'
import { BecameFinalBadge } from './became-final-badge'
import { HighlightedText } from './highlighted-text'
import { InfoItem } from './info-item'
import { SummarizeButton } from './summarize-button'

interface MovementCardProps {
	communication: Communication
	onSummarize: () => void
}

export const MovementCard = ({
	communication,
	onSummarize,
}: MovementCardProps) => {
	return (
		<Card>
			<article className="relative flex w-full flex-col items-start gap-4">
				<div className="flex w-full items-start justify-between gap-2 md:absolute md:top-0 md:right-0 md:w-auto md:flex-row-reverse">
					<SummarizeButton onClick={onSummarize} />
					{communication.becameFinal && <BecameFinalBadge />}
				</div>
				<InfoItem icon="calendar-sm" label="Data" className="w-full md:pr-60">
					<time dateTime={communication.availabilityDate}>
						{formatApiDate(communication.availabilityDate)}
					</time>
				</InfoItem>
				<InfoItem icon="users" label="Destinatários" className="w-full">
					<p className="line-clamp-3">
						{formatRecipients(communication.recipients)}
					</p>
				</InfoItem>
				<InfoItem
					icon="file-text"
					label="Conteúdo da movimentação"
					isSpacious
					className="w-full"
				>
					<p className="whitespace-pre-line">
						<HighlightedText
							text={communication.text}
							term={BECAME_FINAL_TERM}
							isHighlighted={communication.becameFinal}
						/>
					</p>
				</InfoItem>
			</article>
		</Card>
	)
}
