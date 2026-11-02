import { useEffect, useMemo, useState } from 'react'
import Dashboard from '@/components/routes/layout/dashboard/Dashboard.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useIssues } from '@/hooks/useIssues'
import { useListFilter } from '@/hooks/useListFilter'
import { ISSUE_SEVERITY_OPTIONS, issueSearchText, matchesIssueSeverity } from '@/utils/ListFilters'
import { fetchPartnersRequest } from '@/redux/actions/Partner.action'
import {
	fetchActivityRequest,
	setAutoRefresh,
	setDashboardInterval,
} from '@/redux/actions/Dashboard.action'
import type { IntervalId } from '@/redux/types/Dashboard.type'
import { Health } from '@/utils/Health'
import { Utils } from '@/utils/Utils'
import {
	ALL_PARTNERS,
	buildCategoryPerformance,
	buildKpis,
	buildOutcomes,
	buildStockByPartner,
	buildTopTypeGroups,
	intervalOptions,
	sumActivity,
	sumPartnerMetrics,
	toChartPoints,
	toMetricSeries,
	toSuccessTrend,
} from './Dashboard.helper'

function DashboardContainer() {
	const dispatch = useAppDispatch()

	const partners = useAppSelector(state => state.partners.partners)
	const thresholds = useAppSelector(state => state.settings.thresholds)
	const pollSeconds = useAppSelector(state => state.settings.poll_seconds)
	const { interval, activity, recent, isAutoRefresh, isLoading, lastUpdatedAt } = useAppSelector(
		state => state.dashboard
	)
	const { openIssues } = useIssues()

	const [selectedPartner, setSelectedPartner] = useState(ALL_PARTNERS)
	const [now, setNow] = useState(() => new Date())

	useEffect(() => {
		dispatch(fetchActivityRequest())
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), 1000)
		return () => clearInterval(timer)
	}, [])

	useEffect(() => {
		if (!isAutoRefresh) return

		const timer = setInterval(() => {
			dispatch(fetchPartnersRequest())
			dispatch(fetchActivityRequest())
		}, pollSeconds * 1000)

		return () => clearInterval(timer)
	}, [dispatch, isAutoRefresh, pollSeconds])

	const allPartners = useMemo(() => partners ?? [], [partners])

	// Everything below the header follows the partner filter, like the old per-partner dashboard.
	const partnerList = useMemo(
		() =>
			selectedPartner === ALL_PARTNERS
				? allPartners
				: allPartners.filter(partner => partner.ref === selectedPartner),
		[allPartners, selectedPartner]
	)

	const statuses = useMemo(
		() =>
			partnerList.map(partner =>
				Health.getPartnerStatus(partner, Health.getPartnerIssues(partner, thresholds), now)
			),
		// `now` ticks every second; statuses only need partner or threshold changes.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[partnerList, thresholds]
	)

	const activeCount = statuses.filter(status =>
		['critical', 'warning', 'healthy'].includes(status)
	).length
	const attentionCount = statuses.filter(status =>
		['critical', 'warning'].includes(status)
	).length

	const points = useMemo(() => {
		if (!activity) return []

		const refs = selectedPartner === ALL_PARTNERS ? Object.keys(activity) : [selectedPartner]
		return sumActivity(activity, refs)
	}, [activity, selectedPartner])

	const kpis = useMemo(
		() => buildKpis({ partners: partnerList, points, activeCount, attentionCount }),
		[partnerList, points, activeCount, attentionCount]
	)

	const funnel = useMemo(
		() => sumPartnerMetrics(partnerList.map(Health.getPartnerMetrics)),
		[partnerList]
	)

	const partnerNames = useMemo(
		() => Object.fromEntries(allPartners.map(partner => [partner.ref, partner.name])),
		[allPartners]
	)

	const issues = openIssues.filter(
		issue => selectedPartner === ALL_PARTNERS || issue.partner_ref === selectedPartner
	)
	const visibleRecent =
		recent?.filter(
			event => selectedPartner === ALL_PARTNERS || event.partner_ref === selectedPartner
		) ?? null

	const issueList = useListFilter(issues, {
		searchText: issueSearchText,
		matchesFilter: matchesIssueSeverity,
	})

	const typeGroups = useMemo(() => buildTopTypeGroups(partnerList), [partnerList])
	const typeGroupList = useListFilter(typeGroups, {
		searchText: group => `${group.name} ${group.category} ${group.partnerName}`,
	})

	const intervalLabel = intervalOptions.find(option => option.id === interval)?.label ?? interval
	const criticalCount = issues.filter(issue => issue.severity === 'critical').length
	const updatedAgo = lastUpdatedAt
		? Utils.formatDuration(new Date(lastUpdatedAt), now, true)
		: null

	const handleOnIntervalChange = (value: IntervalId) => {
		dispatch(setDashboardInterval(value))
	}

	const handleOnAutoRefreshToggle = () => {
		dispatch(setAutoRefresh(!isAutoRefresh))
	}

	const handleOnRefreshClick = () => {
		dispatch(fetchPartnersRequest())
		dispatch(fetchActivityRequest())
	}

	return (
		<>
			<Dashboard
				isReady={partners !== null}
				partnerCount={allPartners.length}
				intervalLabel={intervalLabel}
				interval={interval}
				intervals={intervalOptions}
				updatedAgo={updatedAgo}
				isAutoRefresh={isAutoRefresh}
				isRefreshing={isLoading}
				criticalCount={criticalCount}
				kpis={kpis}
				partnerOptions={allPartners.filter(
					partner => Health.getVouchers(partner).length > 0
				)}
				selectedPartner={selectedPartner}
				chartPoints={activity ? toChartPoints(points) : null}
				metricSeries={activity ? toMetricSeries(points) : null}
				funnel={funnel}
				issueList={issueList}
				issueFilterOptions={ISSUE_SEVERITY_OPTIONS}
				successTrend={activity ? toSuccessTrend(points) : null}
				successThreshold={thresholds.success_warning}
				categories={buildCategoryPerformance(partnerList)}
				typeGroupList={typeGroupList}
				outcomes={buildOutcomes(partnerList)}
				recent={visibleRecent}
				partnerNames={partnerNames}
				stockByPartner={buildStockByPartner(partnerList, thresholds)}
				onIntervalChange={handleOnIntervalChange}
				onAutoRefreshToggle={handleOnAutoRefreshToggle}
				onRefreshClick={handleOnRefreshClick}
				onSelectedPartnerChange={setSelectedPartner}
			/>
		</>
	)
}

export default DashboardContainer
