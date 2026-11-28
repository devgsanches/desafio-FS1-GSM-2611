import { Icon } from '@/components/icon'

interface EmptyStateProps {
	title: string
	description: string
}

export const EmptyState = ({ title, description }: EmptyStateProps) => {
	return (
		<div role="status" className="flex w-full flex-col items-center gap-4">
			<div className="flex size-12 items-center justify-center rounded-[12px] bg-neutral-200 p-1">
				<Icon name="search-lg" size={24} />
			</div>
			<div className="flex max-w-[300px] flex-col items-center gap-2 text-center text-body-02">
				<p className="font-bold text-text-dark">{title}</p>
				<p className="text-text-soft">{description}</p>
			</div>
		</div>
	)
}
