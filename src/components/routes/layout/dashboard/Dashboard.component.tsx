import { Link } from 'react-router'
import { ArrowRight, CircleAlert, Pause, Play, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'
import { cn } from '@/lib/utils'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import KpiCard from '@/components/shared/kpi-card/KpiCard.component'
import Panel from '@/components/shared/panel/Panel.component'
import FunnelChart from '@/components/shared/funnel-chart/FunnelChart.component'
import IssueList from '@/components/shared/issue-list/IssueList.component'
import StockGauge from '@/components/shared/stock-gauge/StockGauge.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import ListToolbar, {
	type ListToolbarOption,
} from '@/components/shared/list-toolbar/ListToolbar.component'
import type { ListFilter } from '@/hooks/useListFilter'
import ActivityChart, {
	type ActivityChartPoint,
} from '@/components/shared/activity-chart/ActivityChart.component'
import type {
	CategoryPerformance,
	DashboardKpi,
	MetricSeries,
	PartnerOutcome,
	PartnerStock,
	SuccessTrendPoint,
	TypeGroupPerformance,
} from '@/containers/routes/layout/dashboard/Dashboard.helper'
import { ALL_PARTNERS } from '@/containers/routes/layout/dashboard/Dashboard.helper'
import type { Issue } from '@/redux/types/Alert.type'
import type { ActivityEvent, IntervalId } from '@/redux/types/Dashboard.type'
import type { Partner } from '@/redux/types/Partner.type'
import SuccessTrendChart from './SuccessTrendChart.component'
import OutcomesChart from './OutcomesChart.component'
import RecentActivity from './RecentActivity.component'
import MetricsGrid from './MetricsGrid.component'
import CategoryPerformanceChart from './CategoryPerformanceChart.component'
import CategorySuccessChart from './CategorySuccessChart.component'
import TopTypeGroupsTable from './TopTypeGroupsTable.component'

type DashboardProps = {
	isReady: boolean
	partnerCount: number
	intervalLabel: string
	interval: IntervalId
	intervals: { id: IntervalId; label: string }[]
	updatedAgo: string | null
	isAutoRefresh: boolean
	isRefreshing: boolean
	criticalCount: number
	kpis: DashboardKpi[]
	partnerOptions: Partner[]
	selectedPartner: string
	chartPoints: ActivityChartPoint[] | null
	metricSeries: MetricSeries[] | null
	funnel: { awarded: number; claimed: number; redeemed: number }
	issueList: ListFilter<Issue>
	issueFilterOptions: ListToolbarOption[]
	successTrend: SuccessTrendPoint[] | null
	successThreshold: number
	categories: CategoryPerformance[]
	typeGroupList: ListFilter<TypeGroupPerformance>
	outcomes: PartnerOutcome[]
	recent: ActivityEvent[] | null
	partnerNames: Record<string, string>
	stockByPartner: PartnerStock[]
	onIntervalChange: (interval: IntervalId) => void
	onAutoRefreshToggle: () => void
	onRefreshClick: () => void
	onSelectedPartnerChange: (partnerRef: string) => void
}

function Dashboard({
	isReady,
	partnerCount,
	intervalLabel,
	interval,
	intervals,
	updatedAgo,
	isAutoRefresh,
	isRefreshing,
	criticalCount,
	kpis,
	partnerOptions,
	selectedPartner,
	chartPoints,
	metricSeries,
	funnel,
	issueList,
	issueFilterOptions,
	successTrend,
	successThreshold,
	categories,
	typeGroupList,
	outcomes,
	recent,
	partnerNames,
	stockByPartner,
	onIntervalChange,
	onAutoRefreshToggle,
	onRefreshClick,
	onSelectedPartnerChange,
}: DashboardProps) {
	return (
		<>
			{criticalCount > 0 && (
				<Link
					to="/alerts"
					className="mb-5 flex items-center gap-3 rounded-xl bg-critical px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
				>
					<CircleAlert className="size-4" aria-hidden />
					<span className="flex-1">
						{criticalCount} critical{' '}
						{criticalCount === 1 ? 'issue needs' : 'issues need'} attention
					</span>
					<ArrowRight className="size-4" aria-hidden />
				</Link>
			)}

			<PageHeader
				title="Dashboard"
				subtitle={`${partnerCount} partners · rolling ${intervalLabel} intervals`}
				actions={
					<>
						<SearchableSelect
							size="sm"
							className="w-40 bg-card"
							aria-label="Partner"
							value={selectedPartner}
							options={[
								{ value: ALL_PARTNERS, label: 'All partners' },
								...partnerOptions.map(partner => ({
									value: partner.ref,
									label: partner.name,
								})),
							]}
							searchPlaceholder="Search partners"
							onValueChange={onSelectedPartnerChange}
						/>

						<ToggleGroup
							type="single"
							variant="outline"
							size="sm"
							value={interval}
							onValueChange={value => value && onIntervalChange(value as IntervalId)}
							aria-label="Interval"
						>
							{intervals.map(option => (
								<ToggleGroupItem
									key={option.id}
									value={option.id}
									className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
								>
									{option.label}
								</ToggleGroupItem>
							))}
						</ToggleGroup>

						<span className="text-xs text-muted-foreground">
							{updatedAgo === null ? 'Loading…' : `Updated ${updatedAgo} ago`}
						</span>

						<Button
							variant="outline"
							size="sm"
							onClick={onAutoRefreshToggle}
							aria-pressed={isAutoRefresh}
							className={cn(
								isAutoRefresh &&
									'border-primary/40 bg-accent text-accent-foreground'
							)}
						>
							{isAutoRefresh ? <Pause aria-hidden /> : <Play aria-hidden />}
							Auto-refresh {isAutoRefresh ? 'on' : 'off'}
						</Button>

						<Button variant="outline" size="sm" onClick={onRefreshClick}>
							<RefreshCw className={cn(isRefreshing && 'animate-spin')} aria-hidden />
							Refresh
						</Button>
					</>
				}
			/>

			<div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
				{isReady
					? kpis.map(({ id, ...kpi }) => <KpiCard key={id} {...kpi} />)
					: Array.from({ length: 9 }, (_, index) => (
							<Skeleton key={index} className="h-28 rounded-xl" />
						))}
			</div>

			<div className="mt-4 grid gap-4 lg:grid-cols-3">
				<Panel
					className="lg:col-span-2"
					title="Activity per interval"
					description="Awarded, claimed and redeemed in each bucket · drag the handles below to zoom"
				>
					<ActivityChart data={chartPoints} isZoomable />
				</Panel>

				<Panel title="Funnel" description="Awarded → claimed → redeemed (all time)">
					<FunnelChart {...funnel} />
				</Panel>
			</div>

			<div className="mt-4 grid gap-4 lg:grid-cols-3">
				<Panel
					className="lg:col-span-2"
					title="Needs attention"
					description="Open issues by severity"
					isScrollable
					toolbar={
						issueList.total > 0 && (
							<ListToolbar
								search={issueList.search}
								searchPlaceholder="Search partner, voucher or issue"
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
					action={
						<Link
							to="/alerts"
							className="text-xs font-semibold text-primary hover:underline"
						>
							All alerts
						</Link>
					}
				>
					<IssueList
						issues={issueList.items}
						emptyMessage={
							issueList.total === 0
								? 'Nothing needs attention right now.'
								: 'No issues match.'
						}
					/>
				</Panel>

				<Panel
					title="Success rate trend"
					description={`Dashed line marks the ${successThreshold}% threshold`}
				>
					<SuccessTrendChart data={successTrend} threshold={successThreshold} />
				</Panel>
			</div>

			<Panel
				className="mt-4"
				title="Time series metrics"
				description={`Per ${intervalLabel} bucket, including reminders and provisioning failures`}
			>
				<MetricsGrid series={metricSeries} />
			</Panel>

			<div className="mt-4 grid gap-4 lg:grid-cols-3">
				<Panel
					className="lg:col-span-2"
					title="Category performance"
					description="Awarded, claimed and redeemed per reward category"
				>
					{categories.length === 0 ? (
						<EmptyState>No reward categories yet.</EmptyState>
					) : (
						<CategoryPerformanceChart data={categories} />
					)}
				</Panel>

				<Panel title="Success rate by category" description="Claimed ÷ claim attempts">
					{categories.length === 0 ? (
						<EmptyState>No reward categories yet.</EmptyState>
					) : (
						<CategorySuccessChart data={categories} threshold={successThreshold} />
					)}
				</Panel>
			</div>

			<Panel
				className="mt-4"
				title="Top performing type groups"
				description="Reward type groups ranked by claims"
				isScrollable
				toolbar={
					typeGroupList.total > 0 && (
						<ListToolbar
							search={typeGroupList.search}
							searchPlaceholder="Search type group, category or partner"
							shownCount={typeGroupList.items.length}
							totalCount={typeGroupList.total}
							onSearchChange={typeGroupList.setSearch}
						/>
					)
				}
			>
				<TopTypeGroupsTable
					groups={typeGroupList.items}
					emptyMessage={
						typeGroupList.total === 0 ? 'No type groups yet.' : 'No type groups match.'
					}
				/>
			</Panel>

			<div className="mt-4 grid gap-4 lg:grid-cols-3">
				<Panel
					className="lg:col-span-2"
					title="Outcomes by partner"
					description="Redeemed, claimed (unredeemed) and expired"
				>
					<OutcomesChart data={outcomes} />
				</Panel>

				<Panel title="Recent activity" description="Latest claims and redemptions">
					<RecentActivity events={recent} partnerNames={partnerNames} />
				</Panel>
			</div>

			<Panel
				className="mt-4"
				title="Stock by active partner"
				description="Remaining stock vs. available pool"
			>
				{stockByPartner.length === 0 ? (
					<EmptyState>No active partners.</EmptyState>
				) : (
					<div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
						{stockByPartner.map(stock => (
							<Link
								key={stock.ref}
								to={`/partners/${stock.ref}`}
								className="rounded-lg py-1 transition-colors hover:bg-muted"
							>
								<StockGauge
									label={stock.name}
									percent={stock.percent}
									detail={stock.detail}
									tone={stock.tone}
								/>
							</Link>
						))}
					</div>
				)}
			</Panel>
		</>
	)
}

export default Dashboard
