import { Area, AreaChart, Brush, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'

export type ActivityChartPoint = {
	label: string
	awarded: number
	claimed: number
	redeemed: number
}

const chartConfig = {
	awarded: { label: 'Awarded', color: 'var(--chart-1)' },
	claimed: { label: 'Claimed', color: 'var(--chart-2)' },
	redeemed: { label: 'Redeemed', color: 'var(--chart-3)' },
} satisfies ChartConfig

type ActivityChartProps = {
	data: ActivityChartPoint[] | null
	isZoomable?: boolean
}

function ActivityChart({ data, isZoomable = false }: ActivityChartProps) {
	if (!data) return <Skeleton className="h-64 w-full" />

	return (
		<ChartContainer
			config={chartConfig}
			className={isZoomable ? 'aspect-auto h-80 w-full' : 'aspect-auto h-64 w-full'}
		>
			<AreaChart data={data} margin={{ left: -12, right: 8, top: 8 }}>
				<defs>
					{Object.keys(chartConfig).map(key => (
						<linearGradient key={key} id={`fill-${key}`} x1="0" y1="0" x2="0" y2="1">
							<stop
								offset="5%"
								stopColor={`var(--color-${key})`}
								stopOpacity={0.25}
							/>
							<stop
								offset="95%"
								stopColor={`var(--color-${key})`}
								stopOpacity={0.02}
							/>
						</linearGradient>
					))}
				</defs>
				<CartesianGrid vertical={false} strokeDasharray="3 3" />
				<XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} />
				<YAxis tickLine={false} axisLine={false} width={44} />
				<ChartTooltip content={<ChartTooltipContent indicator="line" />} />
				{(['awarded', 'claimed', 'redeemed'] as const).map(key => (
					<Area
						key={key}
						dataKey={key}
						type="monotone"
						stroke={`var(--color-${key})`}
						strokeWidth={2}
						fill={`url(#fill-${key})`}
						isAnimationActive={false}
					/>
				))}
				<ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
				{isZoomable && (
					<Brush
						dataKey="label"
						height={22}
						travellerWidth={8}
						stroke="var(--color-awarded)"
						fill="var(--card)"
						tickFormatter={() => ''}
					/>
				)}
			</AreaChart>
		</ChartContainer>
	)
}

export default ActivityChart
