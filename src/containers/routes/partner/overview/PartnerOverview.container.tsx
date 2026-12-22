import { useEffect, useMemo } from 'react'
import PartnerOverview from '@/components/routes/partner/overview/PartnerOverview.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useListFilter } from '@/hooks/useListFilter'
import { ISSUE_SEVERITY_OPTIONS, issueSearchText, matchesIssueSeverity } from '@/utils/ListFilters'
import { fetchActivityRequest } from '@/redux/actions/Dashboard.action'
import type { Issue } from '@/redux/types/Alert.type'
import type { Partner } from '@/redux/types/Partner.type'
import { Health } from '@/utils/Health'
import { intervalOptions, toChartPoints } from '@/containers/routes/dashboard/Dashboard.helper'
import {
	STOCK_FILTER_OPTIONS,
	buildRewardSegments,
	buildRewardSummaryCards,
	buildStockRows,
	type StockFilter,
} from './PartnerOverview.helper'

type PartnerOverviewContainerProps = {
	partner: Partner
	issues: Issue[]
}

function PartnerOverviewContainer({ partner, issues }: PartnerOverviewContainerProps) {
	const dispatch = useAppDispatch()

	const activity = useAppSelector(state => state.dashboard.activity)
	const interval = useAppSelector(state => state.dashboard.interval)
	const thresholds = useAppSelector(state => state.settings.thresholds)

	useEffect(() => {
		if (!activity) dispatch(fetchActivityRequest())
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	const metrics = Health.getPartnerMetrics(partner)

	const chartPoints = useMemo(() => {
		if (!activity) return null
		return toChartPoints(activity[partner.ref] ?? [])
	}, [activity, partner.ref])

	const stockRows = useMemo(() => buildStockRows(partner, thresholds), [partner, thresholds])

	const stockList = useListFilter(stockRows, {
		searchText: row => `${row.name} ${row.voucherRef} ${row.group}`,
		matchesFilter: (row, filter) => row.stockFilters.includes(filter as StockFilter),
	})
	const issueList = useListFilter(issues, {
		searchText: issueSearchText,
		matchesFilter: matchesIssueSeverity,
	})

	return (
		<>
			<PartnerOverview
				funnel={{
					awarded: metrics.awarded,
					claimed: metrics.claimed,
					redeemed: metrics.redeemed,
				}}
				intervalLabel={
					intervalOptions.find(option => option.id === interval)?.label ?? interval
				}
				chartPoints={chartPoints}
				stockList={stockList}
				stockFilterOptions={STOCK_FILTER_OPTIONS}
				issueList={issueList}
				issueFilterOptions={ISSUE_SEVERITY_OPTIONS}
				summaryCards={buildRewardSummaryCards(partner)}
				segments={buildRewardSegments(partner)}
			/>
		</>
	)
}

export default PartnerOverviewContainer
