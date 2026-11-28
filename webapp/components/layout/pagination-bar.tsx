import {
	Pagination,
	PaginationButton,
	PaginationContent,
	PaginationItem,
	PaginationNext,
	PaginationPrevious,
} from '@/components/ui/pagination'

const MAX_VISIBLE_PAGES = 5

interface PaginationBarProps {
	page: number
	totalPages: number
	onPageChange: (page: number) => void
	disabled?: boolean
}

const getVisiblePages = (page: number, totalPages: number) => {
	const visibleCount = Math.min(MAX_VISIBLE_PAGES, totalPages)
	const firstPage = Math.min(
		Math.max(1, page - Math.floor(visibleCount / 2)),
		totalPages - visibleCount + 1,
	)

	return Array.from({ length: visibleCount }, (_, index) => firstPage + index)
}

export const PaginationBar = ({
	page,
	totalPages,
	onPageChange,
	disabled = false,
}: PaginationBarProps) => {
	if (totalPages <= 1) return null

	return (
		<Pagination>
			<PaginationContent>
				<PaginationItem>
					<PaginationPrevious
						disabled={disabled || page <= 1}
						onClick={() => onPageChange(page - 1)}
					/>
				</PaginationItem>
				{getVisiblePages(page, totalPages).map((pageNumber) => (
					<PaginationItem key={pageNumber}>
						<PaginationButton
							isActive={pageNumber === page}
							aria-label={`Página ${pageNumber}`}
							disabled={disabled}
							onClick={() => onPageChange(pageNumber)}
						>
							{pageNumber}
						</PaginationButton>
					</PaginationItem>
				))}
				<PaginationItem>
					<PaginationNext
						disabled={disabled || page >= totalPages}
						onClick={() => onPageChange(page + 1)}
					/>
				</PaginationItem>
			</PaginationContent>
		</Pagination>
	)
}
