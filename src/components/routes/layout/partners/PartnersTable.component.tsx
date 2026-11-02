import { Link } from 'react-router'
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import StatusBadge from '@/components/shared/status-badge/StatusBadge.component'
import StockBar from '@/components/shared/stock-bar/StockBar.component'
import type {
	PartnerRow,
	PartnerSortKey,
	SortDirection,
} from '@/containers/routes/layout/partners/Partners.helper'
import type { Thresholds } from '@/redux/types/Settings.type'
import { Utils } from '@/utils/Utils'

type PartnersTableProps = {
	rows: PartnerRow[]
	columns: { key: PartnerSortKey; label: string; numeric?: boolean }[]
	sortKey: PartnerSortKey
	sortDirection: SortDirection
	thresholds: Thresholds
	onSortChange: (key: PartnerSortKey) => void
	onDeleteClick: (partnerRef: string) => void
}

const DASH = '—'

function PartnersTable({
	rows,
	columns,
	sortKey,
	sortDirection,
	thresholds,
	onSortChange,
	onDeleteClick,
}: PartnersTableProps) {
	return (
		<div className="overflow-hidden rounded-xl border bg-card">
			<Table>
				<TableHeader>
					<TableRow>
						{columns.map(column => {
							const isSorted = column.key === sortKey
							const SortIcon = !isSorted
								? ArrowUpDown
								: sortDirection === 'asc'
									? ArrowUp
									: ArrowDown

							return (
								<TableHead
									key={column.key}
									aria-sort={
										isSorted
											? sortDirection === 'asc'
												? 'ascending'
												: 'descending'
											: undefined
									}
								>
									<button
										type="button"
										onClick={() => onSortChange(column.key)}
										className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
									>
										{column.label}
										<SortIcon className="size-3 opacity-60" aria-hidden />
									</button>
								</TableHead>
							)
						})}
						<TableHead>
							<span className="sr-only">Actions</span>
						</TableHead>
					</TableRow>
				</TableHeader>

				<TableBody>
					{rows.map(row => (
						<TableRow key={row.ref}>
							<TableCell>
								<StatusBadge status={row.status} />
							</TableCell>
							<TableCell>
								<Link to={`/partners/${row.ref}`} className="hover:underline">
									<p className="font-semibold">{row.name}</p>
									<p className="font-mono text-xs text-muted-foreground">
										{row.ref}
									</p>
								</Link>
							</TableCell>
							<TableCell className="font-mono">{row.types}</TableCell>
							<TableCell className="font-mono">
								{row.isConfigured ? Utils.formatFullNumber(row.awarded) : DASH}
							</TableCell>
							<TableCell className="font-mono">
								{row.isConfigured ? Utils.formatFullNumber(row.claimed) : DASH}
							</TableCell>
							<TableCell className="font-mono">
								{row.isConfigured ? Utils.formatFullNumber(row.redeemed) : DASH}
							</TableCell>
							<TableCell className="min-w-32">
								{row.isConfigured ? (
									<>
										<p className="mb-1 font-mono text-xs">
											{Utils.formatNumber(row.stock)}
										</p>
										<StockBar
											percent={row.stockPercent}
											criticalBelow={thresholds.stock_critical}
											warningBelow={thresholds.stock_warning}
										/>
									</>
								) : (
									DASH
								)}
							</TableCell>
							<TableCell className="font-mono">
								{row.isConfigured ? Utils.formatPercent(row.conversion) : DASH}
							</TableCell>
							<TableCell className="font-mono">
								{row.isConfigured ? Utils.formatPercent(row.successRate) : DASH}
							</TableCell>
							<TableCell className="text-xs text-muted-foreground">
								{Utils.formatRelative(row.lastClaimedAt)}
							</TableCell>
							<TableCell>
								<div className="flex items-center justify-end gap-1">
									<Button variant="outline" size="sm" asChild>
										<Link to={`/partners/${row.ref}`}>View</Link>
									</Button>
									<Button
										variant="ghost"
										size="icon-sm"
										aria-label={`Delete ${row.name}`}
										className="text-critical hover:text-critical"
										onClick={() => onDeleteClick(row.ref)}
									>
										<Trash2 aria-hidden />
									</Button>
								</div>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	)
}

export default PartnersTable
