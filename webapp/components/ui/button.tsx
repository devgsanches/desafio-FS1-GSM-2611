import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
	'flex cursor-pointer items-center justify-center rounded-xl text-body-02 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-secondary-900 disabled:cursor-not-allowed',
	{
		variants: {
			variant: {
				default:
					'bg-primary text-primary-foreground hover:bg-brand-secondary-900 focus-visible:ring-offset-2 disabled:opacity-60',
				outline:
					'shrink-0 whitespace-nowrap border border-border-regular bg-opacities-light-0 text-text-dark hover:bg-neutral-100 disabled:opacity-50 disabled:hover:bg-opacities-light-0',
				ghost:
					'shrink-0 whitespace-nowrap border border-transparent bg-opacities-light-0 text-text-dark hover:bg-neutral-100 disabled:opacity-50 disabled:hover:bg-opacities-light-0',
			},
			size: {
				default: 'min-h-9 gap-2 px-4 py-2',
				sm: 'min-h-8 gap-1 px-3 py-1',
				'icon-sm': 'size-8 gap-1',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
)

type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>

const Button = ({
	className,
	variant = 'default',
	size = 'default',
	...props
}: ButtonProps) => {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	)
}

export { Button, buttonVariants }
