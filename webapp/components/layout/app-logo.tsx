import Image from 'next/image'

const LOGO_SOURCE_WIDTH = 2397
const LOGO_SOURCE_HEIGHT = 400

export const AppLogo = () => {
	return (
		<div className="relative h-[18.653px] w-31 shrink-0">
			<div className="absolute top-[0.24%] bottom-[0.1%] left-[0.55px] aspect-2000/300 overflow-hidden">
				<Image
					src="/images/logo.png"
					alt="JusCash"
					width={LOGO_SOURCE_WIDTH}
					height={LOGO_SOURCE_HEIGHT}
					priority
					className="absolute top-[-35.48%] left-[-25.05%] h-[168.73%] w-[151.67%] max-w-none"
				/>
			</div>
		</div>
	)
}
