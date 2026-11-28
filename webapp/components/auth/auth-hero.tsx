import Image from 'next/image'

const LOGO_SOURCE_WIDTH = 2397
const LOGO_SOURCE_HEIGHT = 400
const HERO_IMAGE_SIZES = '(min-width: 1280px) 685px, 50vw'
const TAGLINE = 'Antecipe honorários advocatícios com a JusCash'

const LOGO_SOURCES = {
	light: '/images/logo-white.png',
	dark: '/images/logo.png',
} as const

interface AuthLogoProps {
	variant?: keyof typeof LOGO_SOURCES
}

const AuthLogo = ({ variant = 'light' }: AuthLogoProps) => {
	return (
		<div className="relative h-7.5 w-49.75 shrink-0">
			<div className="absolute top-[0.07%] bottom-[0.26%] left-[0.24px] aspect-2000/300 overflow-hidden">
				<Image
					src={LOGO_SOURCES[variant]}
					alt="JusCash"
					width={LOGO_SOURCE_WIDTH}
					height={LOGO_SOURCE_HEIGHT}
					priority
					className="absolute top-[-35.32%] left-[-25.03%] h-[168.55%] w-[151.51%] max-w-none"
				/>
			</div>
		</div>
	)
}

export const AuthBrand = () => {
	return (
		<div className="flex w-full flex-col items-center gap-4 px-2 pt-2 pb-8 lg:hidden">
			<AuthLogo variant="dark" />
			<p className="w-full text-center text-body-02 text-text-dark">
				{TAGLINE}
			</p>
		</div>
	)
}

export const AuthHero = () => {
	return (
		<aside className="relative hidden shrink-0 overflow-clip rounded-2xl lg:block lg:h-[calc(100dvh-3rem)] lg:flex-1 xl:h-181.5 xl:w-171.25 xl:flex-none">
			<Image
				src="/images/auth-background.jpg"
				alt=""
				fill
				priority
				sizes={HERO_IMAGE_SIZES}
				className="pointer-events-none rounded-2xl object-cover"
			/>
			<div className="absolute top-1/2 left-[calc(50%+0.5px)] size-194 min-h-full min-w-full -translate-x-1/2 -translate-y-1/2 bg-brand-secondary-900 mix-blend-hard-light" />
			<div className="absolute inset-0 flex flex-col items-start p-8">
				<div className="flex w-full flex-col items-start gap-4">
					<AuthLogo />
					<p className="w-full text-body-02 text-text-light">{TAGLINE}</p>
				</div>
			</div>
		</aside>
	)
}
