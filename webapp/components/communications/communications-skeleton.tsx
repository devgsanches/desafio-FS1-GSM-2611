import { Card } from '@/components/ui/card'
import { COMMUNICATION_MESSAGES } from '@/lib/communications/constants'
import { cn } from '@/lib/utils'

const createKeys = (prefix: string, count: number) =>
	Array.from({ length: count }, (_, index) => `${prefix}-${index}`)

const SKELETON_CARD_KEYS = createKeys('card', 5)
const SKELETON_GROUP_KEYS = createKeys('group', 3)

const SkeletonBar = ({ className }: { className?: string }) => (
	<div
		className={cn(
			'h-4 max-w-full rounded-xl bg-neutral-100 motion-safe:animate-pulse',
			className,
		)}
	/>
)

const SkeletonGroup = () => (
	<div className="flex w-full flex-col gap-2">
		<SkeletonBar className="w-65" />
		<SkeletonBar className="w-full" />
	</div>
)

const CommunicationCardSkeleton = () => (
	<Card className="gap-2">
		<div className="flex w-full items-center justify-between">
			<div className="flex min-w-px flex-1 flex-col gap-2">
				<SkeletonBar className="w-65" />
				<SkeletonBar className="w-full" />
			</div>
			<div className="flex min-w-px flex-1 flex-col items-end gap-2">
				<SkeletonBar className="w-40" />
				<SkeletonBar className="w-[207px]" />
			</div>
		</div>
		{SKELETON_GROUP_KEYS.map((key) => (
			<SkeletonGroup key={key} />
		))}
	</Card>
)

export const CommunicationsSkeleton = () => {
	return (
		<div aria-busy className="flex w-full flex-col items-start gap-4 p-6">
			<span role="status" className="sr-only">
				{COMMUNICATION_MESSAGES.loading}
			</span>
			<Card className="gap-2">
				<SkeletonBar className="w-65" />
				<SkeletonBar className="w-154" />
			</Card>
			<Card>
				<div className="flex w-full items-start gap-4">
					<SkeletonBar className="flex-1" />
					<SkeletonBar className="w-65" />
				</div>
			</Card>
			{SKELETON_CARD_KEYS.map((key) => (
				<CommunicationCardSkeleton key={key} />
			))}
		</div>
	)
}
