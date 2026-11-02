import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/shared/page-header/PageHeader.component'

type PartnerNotFoundProps = {
	isLoading: boolean
	partnerRef: string
}

function PartnerNotFound({ isLoading, partnerRef }: PartnerNotFoundProps) {
	if (isLoading) {
		return (
			<div className="space-y-4">
				<Skeleton className="h-16 w-72" />
				<Skeleton className="h-28 w-full rounded-xl" />
				<Skeleton className="h-80 w-full rounded-xl" />
			</div>
		)
	}

	return (
		<>
			<PageHeader
				title="Partner not found"
				subtitle={`There is no partner with the ref "${partnerRef}".`}
				backTo={{ href: '/partners', label: 'Partners' }}
			/>
			<Button asChild>
				<Link to="/partners">Back to partners</Link>
			</Button>
		</>
	)
}

export default PartnerNotFound
