import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import type { ActivityEvent } from '@/redux/types/Dashboard.type'
import { Utils } from '@/utils/Utils'

type RecentActivityProps = {
	events: ActivityEvent[] | null
	partnerNames: Record<string, string>
}

function RecentActivity({ events, partnerNames }: RecentActivityProps) {
	if (!events) return <Skeleton className="h-64 w-full" />
	if (events.length === 0) return <EmptyState>No activity yet.</EmptyState>

	return (
		<ul className="space-y-2.5">
			{events.map(event => (
				<li key={event.id} className="flex items-center gap-2.5 text-sm">
					<span
						className={cn(
							'size-2 shrink-0 rounded-full',
							event.type === 'claimed' ? 'bg-healthy' : 'bg-chart-3'
						)}
						aria-hidden
					/>
					<span
						className="min-w-0 flex-1 truncate"
						title={partnerNames[event.partner_ref]}
					>
						<span className="font-semibold">{event.voucher_name}</span>{' '}
						<span className="text-muted-foreground">{event.type}</span>
					</span>
					<span className="shrink-0 text-xs text-muted-foreground">
						{Utils.formatRelative(event.created_at)}
					</span>
				</li>
			))}
		</ul>
	)
}

export default RecentActivity
