import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
	'flex min-h-6 shrink-0 items-center justify-center gap-1 rounded-xl px-2 py-1 text-body-02 whitespace-nowrap',
	{
		variants: {
			variant: {
				alert: 'bg-feedback-red-50 text-feedback-red-900',
			},
		},
		defaultVariants: {
			variant: 'alert',
		},
	},
)

type BadgeProps = useRender.ComponentProps<'span'> &
	VariantProps<typeof badgeVariants>

const Badge = ({
	className,
	variant = 'alert',
	render,
	...props
}: BadgeProps) => {
	return useRender({
		defaultTagName: 'span',
		props: mergeProps<'span'>(
			{ className: cn(badgeVariants({ variant }), className) },
			props,
		),
		render,
		state: { slot: 'badge', variant },
	})
}

export { Badge, badgeVariants }
