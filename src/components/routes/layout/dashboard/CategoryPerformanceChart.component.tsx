import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart'
import type { CategoryPerformance } from '@/containers/routes/layout/dashboard/Dashboard.helper'
import { Utils } from '@/utils/Utils'

const chartConfig = {
	awarded: { label: 'Awarded', color: 'var(--chart-1)' },
	claimed: { label: 'Claimed', color: 'var(--chart-2)' },
	redeemed: { label: 'Redeemed', color: 'var(--chart-3)' },
} satisfies ChartConfig

type CategoryPerformanceChartProps = {
	data: CategoryPerformance[]
}

function CategoryPerformanceChart({ data }: CategoryPerformanceChartProps) {
	return (
		<ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
			<BarChart data={data} margin={{ left: -4, right: 8, top: 8 }}>
				<CartesianGrid vertical={false} strokeDasharray="3 3" />
				<XAxis dataKey="name" tickLine={false} axisLine={false} />
				<YAxis
					tickLine={false}
					axisLine={false}
					width={52}
					tickFormatter={value => Utils.formatNumber(value)}
				/>
				<ChartTooltip content={<ChartTooltipContent />} />
				<Bar dataKey="awarded" fill="var(--color-awarded)" radius={[3, 3, 0, 0]} />
				<Bar dataKey="claimed" fill="var(--color-claimed)" radius={[3, 3, 0, 0]} />
				<Bar dataKey="redeemed" fill="var(--color-redeemed)" radius={[3, 3, 0, 0]} />
				<ChartLegend content={<ChartLegendContent />} />
			</BarChart>
		</ChartContainer>
	)
}

export default CategoryPerformanceChart
