import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart'
import type { PartnerOutcome } from '@/containers/routes/layout/dashboard/Dashboard.helper'
import { Utils } from '@/utils/Utils'

const chartConfig = {
	redeemed: { label: 'Redeemed', color: 'var(--chart-3)' },
	unredeemed: { label: 'Claimed (unredeemed)', color: 'var(--chart-2)' },
	expired: { label: 'Expired', color: 'var(--chart-5)' },
} satisfies ChartConfig

type OutcomesChartProps = {
	data: PartnerOutcome[]
}

function OutcomesChart({ data }: OutcomesChartProps) {
	return (
		<ChartContainer
			config={chartConfig}
			className="aspect-auto w-full"
			style={{ height: Math.max(200, data.length * 30 + 70) }}
		>
			<BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
				<CartesianGrid horizontal={false} strokeDasharray="3 3" />
				<XAxis
					type="number"
					tickLine={false}
					axisLine={false}
					tickFormatter={value => Utils.formatNumber(value)}
				/>
				<YAxis
					type="category"
					dataKey="name"
					tickLine={false}
					axisLine={false}
					width={80}
				/>
				<ChartTooltip content={<ChartTooltipContent />} />
				<Bar dataKey="redeemed" stackId="outcome" fill="var(--color-redeemed)" />
				<Bar dataKey="unredeemed" stackId="outcome" fill="var(--color-unredeemed)" />
				<Bar
					dataKey="expired"
					stackId="outcome"
					fill="var(--color-expired)"
					radius={[0, 4, 4, 0]}
				/>
				<ChartLegend content={<ChartLegendContent />} />
			</BarChart>
		</ChartContainer>
	)
}

export default OutcomesChart
