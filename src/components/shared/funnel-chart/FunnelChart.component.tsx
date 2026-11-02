import { Utils } from '@/utils/Utils'

type FunnelChartProps = {
	awarded: number
	claimed: number
	redeemed: number
}

function FunnelChart({ awarded, claimed, redeemed }: FunnelChartProps) {
	const steps = [
		{ label: 'Awarded', value: awarded, color: 'var(--chart-1)', share: null },
		{
			label: 'Claimed',
			value: claimed,
			color: 'var(--chart-2)',
			share: Utils.ratio(claimed, awarded),
		},
		{
			label: 'Redeemed',
			value: redeemed,
			color: 'var(--chart-3)',
			share: Utils.ratio(redeemed, claimed),
		},
	]

	return (
		<div className="space-y-3">
			{steps.map(step => {
				const width = awarded > 0 ? Math.max((step.value / awarded) * 100, 4) : 4

				return (
					<div key={step.label}>
						<div className="mb-1 flex items-baseline justify-between text-xs">
							<span className="font-medium">{step.label}</span>
							<span className="font-mono text-muted-foreground">
								{Utils.formatFullNumber(step.value)}
								{step.share !== null && ` (${Utils.formatPercent(step.share)})`}
							</span>
						</div>
						<div
							className="mx-auto h-7 rounded-md transition-all"
							style={{ width: `${width}%`, background: step.color }}
						/>
					</div>
				)
			})}
		</div>
	)
}

export default FunnelChart
