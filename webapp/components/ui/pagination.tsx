import type { ComponentProps } from 'react'
import { Icon } from '@/components/icon'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const CHEVRON_SIZE = 12

const Pagination = ({ className, ...props }: ComponentProps<'nav'>) => {
	return (
		<nav
			aria-label="Paginação"
			data-slot="pagination"
			className={cn('flex w-full justify-end', className)}
			{...props}
		/>
	)
}

const PaginationContent = ({ className, ...props }: ComponentProps<'ul'>) => {
	return (
		<ul
			data-slot="pagination-content"
			className={cn('flex items-center gap-1', className)}
			{...props}
		/>
	)
}

const PaginationItem = (props: ComponentProps<'li'>) => {
	return <li data-slot="pagination-item" {...props} />
}

interface PaginationButtonProps extends ComponentProps<typeof Button> {
	isActive?: boolean
}

const PaginationButton = ({
	className,
	isActive = false,
	...props
}: PaginationButtonProps) => {
	return (
		<Button
			data-slot="pagination-button"
			aria-current={isActive ? 'page' : undefined}
			variant={isActive ? 'outline' : 'ghost'}
			size="sm"
			className={cn('w-8 px-0', className)}
			{...props}
		/>
	)
}

const PaginationPrevious = (props: ComponentProps<typeof Button>) => {
	return (
		<Button variant="ghost" size="sm" {...props}>
			<Icon name="chevron-left-sm" size={CHEVRON_SIZE} />
			Anterior
		</Button>
	)
}

const PaginationNext = (props: ComponentProps<typeof Button>) => {
	return (
		<Button variant="ghost" size="sm" {...props}>
			Próximo
			<Icon name="chevron-right-sm" size={CHEVRON_SIZE} />
		</Button>
	)
}

export {
	Pagination,
	PaginationButton,
	PaginationContent,
	PaginationItem,
	PaginationNext,
	PaginationPrevious,
}
