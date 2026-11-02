import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import type { TypeGroupPerformance } from '@/containers/routes/layout/dashboard/Dashboard.helper'
import { Utils } from '@/utils/Utils'

type TopTypeGroupsTableProps = {
	groups: TypeGroupPerformance[]
	emptyMessage?: string
}

const rateClassName = (value: number | null) =>
	cn(
		'rounded-full px-2 py-0.5 font-mono text-xs font-medium',
		value === null
			? 'bg-muted text-muted-foreground'
			: value >= 90
				? 'bg-healthy-soft text-healthy'
				: value >= 70
					? 'bg-warning-soft text-warning'
					: 'bg-critical-soft text-critical'
	)

function TopTypeGroupsTable({
	groups,
	emptyMessage = 'No type groups yet.',
}: TopTypeGroupsTableProps) {
	if (groups.length === 0) return <EmptyState>{emptyMessage}</EmptyState>

	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Type group</TableHead>
					<TableHead>Category</TableHead>
					<TableHead>Partner</TableHead>
					<TableHead className="text-right">Awarded</TableHead>
					<TableHead className="text-right">Claimed</TableHead>
					<TableHead className="text-right">Redeemed</TableHead>
					<TableHead className="text-right">Success</TableHead>
					<TableHead className="text-right">Conversion</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{groups.map(group => (
					<TableRow key={group.id}>
						<TableCell className="font-semibold">{group.name}</TableCell>
						<TableCell>
							<span className="rounded-full bg-muted px-2 py-0.5 text-xs">
								{group.category}
							</span>
						</TableCell>
						<TableCell className="text-muted-foreground">{group.partnerName}</TableCell>
						<TableCell className="text-right font-mono">
							{Utils.formatFullNumber(group.awarded)}
						</TableCell>
						<TableCell className="text-right font-mono">
							{Utils.formatFullNumber(group.claimed)}
						</TableCell>
						<TableCell className="text-right font-mono">
							{Utils.formatFullNumber(group.redeemed)}
						</TableCell>
						<TableCell className="text-right">
							<span className={rateClassName(group.successRate)}>
								{Utils.formatPercent(group.successRate)}
							</span>
						</TableCell>
						<TableCell className="text-right">
							<span className={rateClassName(group.conversion)}>
								{Utils.formatPercent(group.conversion)}
							</span>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	)
}

export default TopTypeGroupsTable
