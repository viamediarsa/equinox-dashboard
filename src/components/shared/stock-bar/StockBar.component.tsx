import { cn } from '@/lib/utils'

type StockBarProps = {
	percent: number | null
	warningBelow: number
	criticalBelow: number
	className?: string
}

function StockBar({ percent, warningBelow, criticalBelow, className }: StockBarProps) {
	const value = Math.max(0, Math.min(100, percent ?? 0))

	return (
		<div
			role="meter"
			aria-valuenow={Math.round(value)}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-label={`${value.toFixed(1)}% stock remaining`}
			className={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
		>
			<div
				className={cn(
					'h-full rounded-full transition-all',
					value < criticalBelow
						? 'bg-critical'
						: value < warningBelow
							? 'bg-warning'
							: 'bg-healthy'
				)}
				style={{ width: `${value > 0 ? Math.max(value, 2) : 0}%` }}
			/>
		</div>
	)
}

export default StockBar
