import { Area, AreaChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import type { MetricSeries } from '@/containers/routes/layout/dashboard/Dashboard.helper'
import { Utils } from '@/utils/Utils'

type MetricsGridProps = {
	series: MetricSeries[] | null
}

function MetricsGrid({ series }: MetricsGridProps) {
	if (!series) {
		return (
			<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
				{Array.from({ length: 8 }, (_, index) => (
					<Skeleton key={index} className="h-36 rounded-lg" />
				))}
			</div>
		)
	}

	return (
		<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
			{series.map(metric => {
				const config = {
					value: { label: metric.label, color: metric.color },
				} satisfies ChartConfig

				return (
					<div key={metric.key} className="rounded-lg border p-3">
						<div className="flex items-baseline justify-between gap-2">
							<p className="text-xs font-semibold">{metric.label}</p>
							<p className="font-mono text-sm font-semibold">
								{Utils.formatNumber(metric.total)}
							</p>
						</div>
						<p className="text-[11px] text-muted-foreground">{metric.description}</p>

						<ChartContainer config={config} className="mt-2 aspect-auto h-20 w-full">
							<AreaChart
								data={metric.points}
								margin={{ top: 4, left: 0, right: 0, bottom: 0 }}
							>
								<defs>
									<linearGradient
										id={`metric-${metric.key}`}
										x1="0"
										y1="0"
										x2="0"
										y2="1"
									>
										<stop
											offset="5%"
											stopColor={metric.color}
											stopOpacity={0.3}
										/>
										<stop
											offset="95%"
											stopColor={metric.color}
											stopOpacity={0.02}
										/>
									</linearGradient>
								</defs>
								<XAxis dataKey="label" hide />
								<YAxis hide domain={[0, 'dataMax']} />
								<Tooltip
									cursor={false}
									content={({ active, payload }) =>
										active && payload?.length ? (
											<div className="rounded-md border bg-popover px-2 py-1 text-xs shadow-sm">
												<span className="text-muted-foreground">
													{payload[0].payload.label}
												</span>{' '}
												<span className="font-mono font-semibold">
													{Utils.formatFullNumber(
														Number(payload[0].value)
													)}
												</span>
											</div>
										) : null
									}
								/>
								<Area
									dataKey="value"
									type="monotone"
									stroke={metric.color}
									strokeWidth={1.5}
									fill={`url(#metric-${metric.key})`}
									isAnimationActive={false}
								/>
							</AreaChart>
						</ChartContainer>
					</div>
				)
			})}
		</div>
	)
}

export default MetricsGrid
