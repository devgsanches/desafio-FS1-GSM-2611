import { Suspense } from 'react'
import { CommunicationsView } from '@/components/communications/communications-view'

const CommunicationsPage = () => {
	return (
		<Suspense>
			<CommunicationsView />
		</Suspense>
	)
}

export default CommunicationsPage
