import { Link } from 'react-router'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import StatusBadge from '@/components/shared/status-badge/StatusBadge.component'
import StockBar from '@/components/shared/stock-bar/StockBar.component'
import type { PartnerRow } from '@/containers/routes/layout/partners/Partners.helper'
import type { Thresholds } from '@/redux/types/Settings.type'
import { Utils } from '@/utils/Utils'

type PartnerCardProps = {
	row: PartnerRow
	thresholds: Thresholds
	onDeleteClick: (partnerRef: string) => void
}

const DASH = '—'

function PartnerCard({ row, thresholds, onDeleteClick }: PartnerCardProps) {
	const stats = [
		{ label: 'Awarded', value: Utils.formatFullNumber(row.awarded) },
		{ label: 'Claimed', value: Utils.formatFullNumber(row.claimed) },
		{ label: 'Redeemed', value: Utils.formatFullNumber(row.redeemed) },
		{ label: 'Conv.', value: Utils.formatPercent(row.conversion) },
		{ label: 'Success', value: Utils.formatPercent(row.successRate) },
		{ label: 'Stock', value: Utils.formatNumber(row.stock) },
	]

	return (
		<article className="flex flex-col rounded-xl border bg-card p-4">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<h2 className="truncate font-semibold">{row.name}</h2>
					<p className="font-mono text-xs text-muted-foreground">
						{row.ref} · {row.types} types
					</p>
				</div>
				<StatusBadge status={row.status} />
			</div>

			{row.issueSummary && (
				<p className="mt-2 text-xs text-muted-foreground">{row.issueSummary}</p>
			)}

			<dl className="mt-3 grid grid-cols-3 gap-x-3 gap-y-2">
				{stats.map(stat => (
					<div key={stat.label}>
						<dt className="text-xs text-muted-foreground">{stat.label}</dt>
						<dd className="font-mono text-sm font-medium">
							{row.isConfigured ? stat.value : DASH}
						</dd>
					</div>
				))}
			</dl>

			{row.isConfigured && (
				<StockBar
					className="mt-3"
					percent={row.stockPercent}
					criticalBelow={thresholds.stock_critical}
					warningBelow={thresholds.stock_warning}
				/>
			)}

			<div className="mt-auto flex items-center gap-2 pt-4">
				<p className="flex-1 text-xs text-muted-foreground">
					Last claim {Utils.formatRelative(row.lastClaimedAt)}
				</p>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={`Delete ${row.name}`}
					className="text-critical hover:text-critical"
					onClick={() => onDeleteClick(row.ref)}
				>
					<Trash2 aria-hidden />
				</Button>
				<Button variant="outline" size="sm" asChild>
					<Link to={`/partners/${row.ref}`}>View</Link>
				</Button>
			</div>
		</article>
	)
}

export default PartnerCard
