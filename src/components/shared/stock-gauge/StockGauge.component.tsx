type StockGaugeProps = {
	label: string
	percent: number
	detail: string
	tone: 'critical' | 'warning' | 'healthy'
}

const ARC_LENGTH = Math.PI * 30

function StockGauge({ label, percent, detail, tone }: StockGaugeProps) {
	const value = Math.max(0, Math.min(100, percent))

	return (
		<div className="flex flex-col items-center text-center">
			<svg viewBox="0 0 76 44" className="w-24" aria-hidden>
				<path
					d="M 8 38 A 30 30 0 0 1 68 38"
					fill="none"
					strokeWidth="7"
					strokeLinecap="round"
					className="stroke-muted"
				/>
				<path
					d="M 8 38 A 30 30 0 0 1 68 38"
					fill="none"
					strokeWidth="7"
					strokeLinecap="round"
					strokeDasharray={`${(value / 100) * ARC_LENGTH} ${ARC_LENGTH}`}
					style={{ stroke: `var(--${tone})` }}
				/>
				<text
					x="38"
					y="37"
					textAnchor="middle"
					className="fill-foreground font-mono text-[11px] font-semibold"
				>
					{Math.round(value)}%
				</text>
			</svg>
			<p className="mt-1 text-xs font-semibold">{label}</p>
			<p className="font-mono text-[10px] text-muted-foreground">{detail}</p>
		</div>
	)
}

export default StockGauge
