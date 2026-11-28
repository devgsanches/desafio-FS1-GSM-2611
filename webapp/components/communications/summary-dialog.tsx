'use client'

import { Icon } from '@/components/icon'
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { SUMMARY_PLACEHOLDER } from '@/lib/communications/constants'

interface SummaryDialogProps {
	isOpen: boolean
	onClose: () => void
}

export const SummaryDialog = ({ isOpen, onClose }: SummaryDialogProps) => {
	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="h-[691px] w-160">
				<DialogHeader>
					<DialogTitle>Resumo com IA</DialogTitle>
					<DialogClose
						aria-label="Fechar"
						className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<Icon name="x" />
					</DialogClose>
				</DialogHeader>
				<DialogBody>
					<p className="w-full whitespace-pre-line">{SUMMARY_PLACEHOLDER}</p>
				</DialogBody>
				<DialogFooter>
					<DialogClose render={<Button variant="outline" />}>
						Fechar
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
