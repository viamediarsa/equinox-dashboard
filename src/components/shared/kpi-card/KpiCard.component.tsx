import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import InfoTip from '../info-tip/InfoTip.component'

export type KpiTone = 'positive' | 'negative' | 'neutral'

type KpiCardProps = {
	label: string
	value: string
	info?: string
	delta?: string
	deltaTone?: KpiTone
	deltaDirection?: 'up' | 'down'
}

function KpiCard({
	label,
	value,
	info,
	delta,
	deltaTone = 'neutral',
	deltaDirection,
}: KpiCardProps) {
	const DeltaIcon = deltaDirection === 'down' ? ArrowDownRight : ArrowUpRight

	return (
		<div className="rounded-xl border bg-card p-4">
			<div className="flex items-start gap-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
				<span>{label}</span>
				{info && <InfoTip text={info} />}
			</div>

			<p className="mt-2 font-mono text-2xl font-semibold tracking-tight">{value}</p>

			{delta && (
				<p
					className={cn(
						'mt-1 flex items-start gap-0.5 text-xs',
						deltaTone === 'positive' && 'text-healthy',
						deltaTone === 'negative' && 'text-critical',
						deltaTone === 'neutral' && 'text-muted-foreground'
					)}
				>
					{deltaDirection && <DeltaIcon className="mt-0.5 size-3 shrink-0" aria-hidden />}
					<span>{delta}</span>
				</p>
			)}
		</div>
	)
}

export default KpiCard
