'use client'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const Dialog = (props: DialogPrimitive.Root.Props) => {
	return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

const DialogClose = (props: DialogPrimitive.Close.Props) => {
	return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

const DialogOverlay = ({
	className,
	...props
}: DialogPrimitive.Backdrop.Props) => {
	return (
		<DialogPrimitive.Backdrop
			data-slot="dialog-overlay"
			className={cn('fixed inset-0 z-50 bg-overlay', className)}
			{...props}
		/>
	)
}

const DialogContent = ({
	className,
	...props
}: DialogPrimitive.Popup.Props) => {
	return (
		<DialogPrimitive.Portal data-slot="dialog-portal">
			<DialogOverlay />
			<DialogPrimitive.Popup
				data-slot="dialog-content"
				className={cn(
					'fixed inset-0 z-50 m-auto flex max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] flex-col items-end overflow-clip rounded-2xl border border-border-regular bg-popover text-popover-foreground shadow-lg outline-none',
					className,
				)}
				{...props}
			/>
		</DialogPrimitive.Portal>
	)
}

const DialogHeader = ({ className, ...props }: ComponentProps<'header'>) => {
	return (
		<header
			data-slot="dialog-header"
			className={cn('flex w-full items-start gap-2 p-6', className)}
			{...props}
		/>
	)
}

const DialogTitle = ({ className, ...props }: DialogPrimitive.Title.Props) => {
	return (
		<DialogPrimitive.Title
			data-slot="dialog-title"
			className={cn('min-w-px flex-1 text-heading-06 font-bold', className)}
			{...props}
		/>
	)
}

const DialogBody = ({ className, ...props }: ComponentProps<'div'>) => {
	return (
		<div
			data-slot="dialog-body"
			className={cn(
				'flex min-h-px w-full flex-1 flex-col gap-2 overflow-y-auto bg-background-white px-6 text-body-01',
				className,
			)}
			{...props}
		/>
	)
}

const DialogFooter = ({ className, ...props }: ComponentProps<'footer'>) => {
	return (
		<footer
			data-slot="dialog-footer"
			className={cn(
				'flex w-full items-center justify-end gap-2 p-6',
				className,
			)}
			{...props}
		/>
	)
}

export {
	Dialog,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogOverlay,
	DialogTitle,
}
