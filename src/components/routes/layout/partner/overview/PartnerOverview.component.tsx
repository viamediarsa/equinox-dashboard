import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart'
import Panel from '@/components/shared/panel/Panel.component'
import FunnelChart from '@/components/shared/funnel-chart/FunnelChart.component'
import IssueList from '@/components/shared/issue-list/IssueList.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import ListToolbar, {
	type ListToolbarOption,
} from '@/components/shared/list-toolbar/ListToolbar.component'
import type { ListFilter } from '@/hooks/useListFilter'
import ActivityChart, {
	type ActivityChartPoint,
} from '@/components/shared/activity-chart/ActivityChart.component'
import type { Issue } from '@/redux/types/Alert.type'
import type {
	RewardSegment,
	RewardSummaryCard,
	StockRow,
} from '@/containers/routes/layout/partner/overview/PartnerOverview.helper'
import { cn } from '@/lib/utils'
import { Utils } from '@/utils/Utils'

const stockChartConfig = {
	stock: { label: 'Stock', color: 'var(--chart-1)' },
	issued: { label: 'Issued', color: 'var(--muted-foreground)' },
} satisfies ChartConfig

type PartnerOverviewProps = {
	funnel: { awarded: number; claimed: number; redeemed: number }
	intervalLabel: string
	chartPoints: ActivityChartPoint[] | null
	stockList: ListFilter<StockRow>
	stockFilterOptions: ListToolbarOption[]
	issueList: ListFilter<Issue>
	issueFilterOptions: ListToolbarOption[]
	summaryCards: RewardSummaryCard[]
	segments: RewardSegment[]
}

function PartnerOverview({
	funnel,
	intervalLabel,
	chartPoints,
	stockList,
	stockFilterOptions,
	issueList,
	issueFilterOptions,
	summaryCards,
	segments,
}: PartnerOverviewProps) {
	const stockByVoucher = stockList.items

	return (
		<>
			<Panel title="Rewards summary" description="Lifestyle vouchers vs. other rewards">
				<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
					{summaryCards.map(card => (
						<div key={card.label} className="rounded-lg bg-muted/60 px-3 py-2.5">
							<p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
								{card.label}
							</p>
							<p className="mt-1 font-mono text-xl font-semibold">{card.value}</p>
						</div>
					))}
				</div>

				<div className="mt-4 space-y-4">
					{segments.map(segment => (
						<div key={segment.id} className="rounded-lg border p-3">
							<h3 className="text-sm font-semibold text-primary">{segment.label}</h3>
							<div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
								{segment.groups.map(group => (
									<dl key={group.title} className="space-y-1">
										<dt className="text-xs font-semibold">{group.title}</dt>
										{group.rows.map(row => (
											<dd
												key={row.label}
												className="flex justify-between gap-2 text-xs"
											>
												<span className="text-muted-foreground">
													{row.label}
												</span>
												<span
													className={cn(
														'font-mono font-medium',
														row.tone
													)}
												>
													{row.value}
												</span>
											</dd>
										))}
									</dl>
								))}
							</div>
						</div>
					))}
				</div>
			</Panel>

			<div className="grid gap-4 lg:grid-cols-3">
				<Panel title="Funnel">
					<FunnelChart {...funnel} />
				</Panel>

				<Panel
					className="lg:col-span-2"
					title="Claimed & redeemed trend"
					description={`Per ${intervalLabel}`}
				>
					<ActivityChart data={chartPoints} />
				</Panel>
			</div>

			<div className="grid gap-4 lg:grid-cols-3">
				<Panel
					className="lg:col-span-2"
					title="Stock vs. available per voucher"
					isScrollable
					toolbar={
						stockList.total > 0 && (
							<ListToolbar
								search={stockList.search}
								searchPlaceholder="Search vouchers"
								shownCount={stockByVoucher.length}
								totalCount={stockList.total}
								filter={stockList.filter}
								filterLabel="Filter by stock"
								filterOptions={stockFilterOptions}
								onSearchChange={stockList.setSearch}
								onFilterChange={stockList.setFilter}
							/>
						)
					}
				>
					{stockList.total === 0 ? (
						<EmptyState>No vouchers configured yet.</EmptyState>
					) : stockByVoucher.length === 0 ? (
						<EmptyState>No vouchers match.</EmptyState>
					) : (
						<ChartContainer
							config={stockChartConfig}
							className="aspect-auto w-full"
							style={{ height: Math.max(160, stockByVoucher.length * 44 + 70) }}
						>
							<BarChart
								data={stockByVoucher}
								layout="vertical"
								margin={{ left: 8, right: 16 }}
							>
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
									width={120}
								/>
								<ChartTooltip content={<ChartTooltipContent />} />
								<Bar dataKey="stock" stackId="pool" fill="var(--color-stock)" />
								<Bar
									dataKey="issued"
									stackId="pool"
									fill="var(--color-issued)"
									fillOpacity={0.25}
									radius={[0, 4, 4, 0]}
								/>
								<ChartLegend content={<ChartLegendContent />} />
							</BarChart>
						</ChartContainer>
					)}
				</Panel>

				<Panel
					title="Issues"
					isScrollable
					toolbar={
						issueList.total > 0 && (
							<ListToolbar
								search={issueList.search}
								searchPlaceholder="Search issues"
								shownCount={issueList.items.length}
								totalCount={issueList.total}
								filter={issueList.filter}
								filterLabel="Filter by severity"
								filterOptions={issueFilterOptions}
								onSearchChange={issueList.setSearch}
								onFilterChange={issueList.setFilter}
							/>
						)
					}
				>
					<IssueList
						issues={issueList.items}
						showPartner={false}
						showView={false}
						emptyMessage={
							issueList.total === 0
								? 'No issues for this partner.'
								: 'No issues match.'
						}
					/>
				</Panel>
			</div>
		</>
	)
}

export default PartnerOverview
