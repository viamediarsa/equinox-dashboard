import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts'
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import type { SuccessTrendPoint } from '@/containers/routes/layout/dashboard/Dashboard.helper'

const chartConfig = {
	rate: { label: 'Success rate', color: 'var(--chart-1)' },
} satisfies ChartConfig

type SuccessTrendChartProps = {
	data: SuccessTrendPoint[] | null
	threshold: number
}

function SuccessTrendChart({ data, threshold }: SuccessTrendChartProps) {
	if (!data) return <Skeleton className="h-64 w-full" />

	const lowest = Math.min(
		threshold,
		...data.map(point => point.rate ?? 100).filter(rate => rate > 0)
	)

	return (
		<ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
			<LineChart data={data} margin={{ left: -12, right: 12, top: 8 }}>
				<CartesianGrid vertical={false} strokeDasharray="3 3" />
				<XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={40} />
				<YAxis
					tickLine={false}
					axisLine={false}
					width={44}
					domain={[Math.floor(lowest - 2), 100]}
					tickFormatter={value => `${value}%`}
				/>
				<ChartTooltip content={<ChartTooltipContent indicator="line" />} />
				<ReferenceLine
					y={threshold}
					stroke="var(--warning)"
					strokeDasharray="4 4"
					label={{
						value: `${threshold}%`,
						position: 'insideBottomRight',
						fill: 'var(--warning)',
						fontSize: 10,
					}}
				/>
				<Line
					dataKey="rate"
					type="monotone"
					stroke="var(--color-rate)"
					strokeWidth={2}
					dot={false}
					connectNulls
					isAnimationActive={false}
				/>
			</LineChart>
		</ChartContainer>
	)
}

export default SuccessTrendChart
