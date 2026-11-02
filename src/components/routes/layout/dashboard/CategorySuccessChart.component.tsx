import { cn } from '@/lib/utils'
import type { CategoryPerformance } from '@/containers/routes/layout/dashboard/Dashboard.helper'

type CategorySuccessChartProps = {
	data: CategoryPerformance[]
	threshold: number
}

function CategorySuccessChart({ data, threshold }: CategorySuccessChartProps) {
	return (
		<ul className="space-y-3">
			{data.map(category => (
				<li key={category.name}>
					<div className="mb-1 flex items-baseline justify-between text-xs">
						<span className="font-medium">{category.name}</span>
						<span
							className={cn(
								'font-mono font-semibold',
								category.successRate < threshold ? 'text-warning' : 'text-healthy'
							)}
						>
							{category.successRate.toFixed(1)}%
						</span>
					</div>
					<div className="relative h-2 overflow-hidden rounded-full bg-muted">
						<div
							className={cn(
								'h-full rounded-full',
								category.successRate < threshold ? 'bg-warning' : 'bg-healthy'
							)}
							style={{ width: `${category.successRate}%` }}
						/>
						<div
							className="absolute inset-y-0 w-px bg-foreground/40"
							style={{ left: `${threshold}%` }}
							aria-hidden
						/>
					</div>
				</li>
			))}
		</ul>
	)
}

export default CategorySuccessChart
