import { Link } from 'react-router'
import { Check, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ISSUE_LABELS } from '@/utils/Health'
import type { Issue } from '@/redux/types/Alert.type'
import StatusBadge from '../status-badge/StatusBadge.component'
import EmptyState from '../empty-state/EmptyState.component'

type IssueListProps = {
	issues: Issue[]
	showPartner?: boolean
	showView?: boolean
	acknowledgedIds?: string[]
	emptyMessage?: string
	onAcknowledge?: (issueId: string) => void
	onUnacknowledge?: (issueId: string) => void
}

function IssueList({
	issues,
	showPartner = true,
	showView = true,
	acknowledgedIds = [],
	emptyMessage = 'Nothing needs attention right now.',
	onAcknowledge,
	onUnacknowledge,
}: IssueListProps) {
	if (issues.length === 0) return <EmptyState>{emptyMessage}</EmptyState>

	return (
		<ul className="divide-y">
			{issues.map(issue => {
				const isAcknowledged = acknowledgedIds.includes(issue.id)

				return (
					<li
						key={issue.id}
						className={cn(
							'flex flex-wrap items-center gap-3 py-2.5 sm:flex-nowrap',
							isAcknowledged && 'opacity-55'
						)}
					>
						<StatusBadge status={issue.severity} />

						<div className="min-w-0 flex-1">
							<p className="truncate text-sm">
								{showPartner && (
									<span className="font-semibold">{issue.partner_name} · </span>
								)}
								<span className={cn(!showPartner && 'font-semibold')}>
									{issue.voucher_name}
								</span>
							</p>
							<p className="text-xs text-muted-foreground">
								<span className="font-medium text-foreground">
									{ISSUE_LABELS[issue.type]}
								</span>{' '}
								— {issue.message}
							</p>
						</div>

						<span className="shrink-0 rounded-md bg-muted px-2 py-1 font-mono text-[11px] font-medium">
							{issue.metric}
						</span>

						{onAcknowledge &&
							(isAcknowledged ? (
								<Button
									variant="outline"
									size="sm"
									onClick={() => onUnacknowledge?.(issue.id)}
								>
									<Undo2 aria-hidden />
									Reopen
								</Button>
							) : (
								<Button
									variant="outline"
									size="sm"
									onClick={() => onAcknowledge(issue.id)}
								>
									<Check aria-hidden />
									Acknowledge
								</Button>
							))}

						{showView && (
							<Button size="sm" asChild>
								<Link
									to={`/partners/${issue.partner_ref}?tab=vouchers&voucher=${encodeURIComponent(issue.voucher_ref)}`}
								>
									View
								</Link>
							</Button>
						)}
					</li>
				)
			})}
		</ul>
	)
}

export default IssueList
