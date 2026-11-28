import { Suspense } from 'react'
import { CaseDetailsView } from '@/components/communications/case-details-view'

const CaseDetailsPage = () => {
	return (
		<Suspense>
			<CaseDetailsView />
		</Suspense>
	)
}

export default CaseDetailsPage
