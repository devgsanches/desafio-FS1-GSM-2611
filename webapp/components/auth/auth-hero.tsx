import Image from 'next/image'

const LOGO_SOURCE_WIDTH = 2397
const LOGO_SOURCE_HEIGHT = 400
const HERO_IMAGE_SIZES = '685px'

const AuthLogo = () => {
	return (
		<div className="relative h-7.5 w-49.75 shrink-0">
			<div className="absolute top-[0.07%] bottom-[0.26%] left-[0.24px] aspect-2000/300 overflow-hidden">
				<Image
					src="/images/logo-white.png"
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

export const AuthHero = () => {
	return (
		<aside className="relative hidden h-181.5 w-171.25 shrink-0 overflow-clip rounded-2xl lg:block">
			<Image
				src="/images/auth-background.jpg"
				alt=""
				fill
				priority
				sizes={HERO_IMAGE_SIZES}
				className="pointer-events-none rounded-2xl object-cover"
			/>
			<div className="absolute top-1/2 left-[calc(50%+0.5px)] size-194 -translate-x-1/2 -translate-y-1/2 bg-brand-secondary-900 mix-blend-hard-light" />
			<div className="absolute inset-0 flex flex-col items-start p-8">
				<div className="flex w-full flex-col items-start gap-4">
					<AuthLogo />
					<p className="w-full text-body-02 text-text-light">
						Antecipe honorários advocatícios com a JusCash
					</p>
				</div>
			</div>
		</aside>
	)
}
