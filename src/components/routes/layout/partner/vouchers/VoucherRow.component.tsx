import { Layers, Package, Pencil, Power } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import StatusBadge from '@/components/shared/status-badge/StatusBadge.component'
import StockBar from '@/components/shared/stock-bar/StockBar.component'
import InfoTip from '@/components/shared/info-tip/InfoTip.component'
import type { VoucherView } from '@/containers/routes/layout/partner/vouchers/PartnerVouchers.helper'
import type { Thresholds } from '@/redux/types/Settings.type'

type VoucherRowProps = {
	voucher: VoucherView
	thresholds: Thresholds
	onDetailsClick: (voucherRef: string) => void
	onExpireClick: (voucherRef: string) => void
	onDatesClick: (voucherRef: string) => void
	onStockClick: (voucherRef: string) => void
}

function VoucherRow({
	voucher,
	thresholds,
	onDetailsClick,
	onExpireClick,
	onDatesClick,
	onStockClick,
}: VoucherRowProps) {
	const isActive = voucher.status === 'active'

	return (
		<article className="px-4 py-4">
			<div className="flex flex-wrap items-center gap-2">
				<h3 className="font-semibold">{voucher.name}</h3>
				<span className="font-mono text-xs text-muted-foreground">{voucher.ref}</span>
				<span
					className={cn(
						'rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase',
						isActive
							? 'bg-primary text-primary-foreground'
							: 'bg-muted text-muted-foreground'
					)}
				>
					{voucher.status}
				</span>
				<StatusBadge status={voucher.health} />

				<div className="ml-auto flex flex-wrap gap-1.5">
					<Button variant="outline" size="sm" onClick={() => onDetailsClick(voucher.ref)}>
						<Layers aria-hidden />
						Details
					</Button>
					<Button
						variant="outline"
						size="sm"
						disabled={voucher.status === 'expired'}
						onClick={() => onExpireClick(voucher.ref)}
					>
						<Power aria-hidden />
						Expire
					</Button>
					<Button variant="outline" size="sm" onClick={() => onDatesClick(voucher.ref)}>
						<Pencil aria-hidden />
						Dates
					</Button>
					<Button variant="outline" size="sm" onClick={() => onStockClick(voucher.ref)}>
						<Package aria-hidden />
						Stock
					</Button>
				</div>
			</div>

			{voucher.issues.length > 0 && (
				<ul className="mt-1.5 space-y-0.5 text-xs text-critical">
					{voucher.issues.map(issue => (
						<li key={issue}>• {issue}</li>
					))}
				</ul>
			)}

			<div className="mt-3 grid gap-4 md:grid-cols-[14rem_1fr]">
				<div className="space-y-1 text-xs text-muted-foreground">
					<div className="flex items-center justify-between gap-2 text-foreground">
						<span>Stock</span>
						<span className="font-mono">{voucher.stockLabel}</span>
					</div>
					<StockBar
						percent={voucher.stockPercent}
						criticalBelow={thresholds.stock_critical}
						warningBelow={thresholds.stock_warning}
					/>
					<p className="pt-1.5">Start {voucher.startLabel}</p>
					<p>End {voucher.endLabel}</p>
					<p>Last claimed {voucher.lastClaimedLabel}</p>
					<p>Last redeemed {voucher.lastRedeemedLabel}</p>
				</div>

				<dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-5">
					{voucher.stats.map(stat => (
						<div key={stat.label}>
							<dt className="flex items-center gap-1 text-xs text-muted-foreground">
								{stat.label}
								<InfoTip text={stat.info} />
							</dt>
							<dd className="font-mono text-sm font-medium">{stat.value}</dd>
						</div>
					))}
				</dl>
			</div>
		</article>
	)
}

export default VoucherRow
