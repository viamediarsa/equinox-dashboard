import { format } from 'date-fns'
import { Health, type PartnerMetrics } from '@/utils/Health'
import { Utils } from '@/utils/Utils'
import type { ActivityChartPoint } from '@/components/shared/activity-chart/ActivityChart.component'
import type { KpiTone } from '@/components/shared/kpi-card/KpiCard.component'
import type { ActivityPoint, IntervalId } from '@/redux/types/Dashboard.type'
import type { Partner } from '@/redux/types/Partner.type'
import type { Thresholds } from '@/redux/types/Settings.type'

export const ALL_PARTNERS = 'all'

export const intervalOptions: { id: IntervalId; label: string }[] = [
	{ id: '1m', label: '1 min' },
	{ id: '5m', label: '5 min' },
	{ id: '15m', label: '15 min' },
	{ id: '30m', label: '30 min' },
	{ id: '1h', label: '1 hour' },
]

type MetricKey = Exclude<keyof ActivityPoint, 'timestamp'>

export const METRIC_SERIES: {
	key: MetricKey
	label: string
	description: string
	color: string
}[] = [
	{
		key: 'awarded',
		label: 'Awarded rewards',
		description: 'Total rewards awarded',
		color: 'var(--chart-1)',
	},
	{
		key: 'claimed',
		label: 'Claimed rewards',
		description: 'Successfully claimed rewards',
		color: 'var(--chart-2)',
	},
	{
		key: 'attempts',
		label: 'Claim attempts',
		description: 'Total claim attempts',
		color: 'var(--chart-4)',
	},
	{
		key: 'redeemed',
		label: 'Redeemed rewards',
		description: 'Successfully redeemed rewards',
		color: 'var(--chart-3)',
	},
	{
		key: 'expired',
		label: 'Expired rewards',
		description: 'Rewards that expired',
		color: 'var(--inactive)',
	},
	{
		key: 'reminders',
		label: 'Reminders sent',
		description: 'Expiry reminder SMSes sent',
		color: 'var(--chart-1)',
	},
	{
		key: 'api_rejected',
		label: 'API rejected',
		description: 'Failed API requests',
		color: 'var(--critical)',
	},
	{
		key: 'auto_provision_errors',
		label: 'Auto-provision errors',
		description: 'Auto-provisioning failures',
		color: 'var(--warning)',
	},
]

export type MetricSeries = (typeof METRIC_SERIES)[number] & {
	total: number
	points: { label: string; value: number }[]
}

export type CategoryPerformance = {
	name: string
	awarded: number
	claimed: number
	redeemed: number
	successRate: number
}

export type TypeGroupPerformance = {
	id: string
	name: string
	category: string
	partnerName: string
	awarded: number
	claimed: number
	redeemed: number
	successRate: number | null
	conversion: number | null
}

export type DashboardKpi = {
	id: string
	label: string
	value: string
	info?: string
	delta?: string
	deltaTone?: KpiTone
	deltaDirection?: 'up' | 'down'
}

export type SuccessTrendPoint = {
	label: string
	rate: number | null
}

export type PartnerOutcome = {
	name: string
	redeemed: number
	unredeemed: number
	expired: number
}

export type PartnerStock = {
	ref: string
	name: string
	percent: number
	detail: string
	tone: 'critical' | 'warning' | 'healthy'
}

const METRIC_KEYS: MetricKey[] = [
	'awarded',
	'claimed',
	'redeemed',
	'expired',
	'attempts',
	'reminders',
	'api_rejected',
	'auto_provision_errors',
]

const EMPTY_POINT = Object.fromEntries(METRIC_KEYS.map(key => [key, 0])) as Omit<
	ActivityPoint,
	'timestamp'
>

export const sumActivity = (
	activity: Record<string, ActivityPoint[]>,
	partnerRefs: string[]
): ActivityPoint[] => {
	const series = partnerRefs.map(ref => activity[ref]).filter(Boolean)
	if (series.length === 0) return []

	return series[0].map((point, index) => {
		const total: ActivityPoint = { ...EMPTY_POINT, timestamp: point.timestamp }

		series.forEach(list => {
			METRIC_KEYS.forEach(key => {
				total[key] += list[index][key]
			})
		})

		return total
	})
}

const formatBucket = (timestamp: string) => format(new Date(timestamp), 'hh:mm a')

export const toMetricSeries = (points: ActivityPoint[]): MetricSeries[] =>
	METRIC_SERIES.map(series => ({
		...series,
		total: points.reduce((sum, point) => sum + point[series.key], 0),
		points: points.map(point => ({
			label: formatBucket(point.timestamp),
			value: point[series.key],
		})),
	}))

export const buildCategoryPerformance = (partners: Partner[]): CategoryPerformance[] => {
	const categories = new Map<string, CategoryPerformance & { attempts: number }>()

	partners.forEach(partner =>
		partner.groups.forEach(group => {
			const current = categories.get(group.category) ?? {
				name: group.category,
				awarded: 0,
				claimed: 0,
				redeemed: 0,
				attempts: 0,
				successRate: 0,
			}

			group.vouchers.forEach(voucher => {
				current.awarded += voucher.awarded
				current.claimed += voucher.claimed
				current.redeemed += voucher.redeemed
				current.attempts += voucher.attempts
			})

			categories.set(group.category, current)
		})
	)

	return [...categories.values()]
		.map(({ attempts, ...category }) => ({
			...category,
			successRate: Number((Utils.ratio(category.claimed, attempts) ?? 0).toFixed(1)),
		}))
		.sort((a, b) => b.awarded - a.awarded)
}

export const buildTopTypeGroups = (partners: Partner[]): TypeGroupPerformance[] =>
	partners
		.flatMap(partner =>
			partner.groups.map(group => {
				const sum = (key: 'awarded' | 'claimed' | 'redeemed' | 'attempts') =>
					group.vouchers.reduce((total, voucher) => total + voucher[key], 0)

				return {
					id: `${partner.ref}:${group.id}`,
					name: group.name,
					category: group.category,
					partnerName: partner.name,
					awarded: sum('awarded'),
					claimed: sum('claimed'),
					redeemed: sum('redeemed'),
					successRate: Utils.ratio(sum('claimed'), sum('attempts')),
					conversion: Utils.ratio(sum('claimed'), sum('awarded')),
				}
			})
		)
		.sort((a, b) => b.claimed - a.claimed)

export const toChartPoints = (points: ActivityPoint[]): ActivityChartPoint[] =>
	points.map(point => ({
		label: formatBucket(point.timestamp),
		awarded: point.awarded,
		claimed: point.claimed,
		redeemed: point.redeemed,
	}))

export const toSuccessTrend = (points: ActivityPoint[]): SuccessTrendPoint[] =>
	points.map(point => {
		const rate = Utils.ratio(point.claimed, point.attempts)
		return {
			label: formatBucket(point.timestamp),
			rate: rate === null ? null : Number(rate.toFixed(1)),
		}
	})

export const sumPartnerMetrics = (metrics: PartnerMetrics[]) =>
	metrics.reduce(
		(total, item) => ({
			awarded: total.awarded + item.awarded,
			claimed: total.claimed + item.claimed,
			attempts: total.attempts + item.attempts,
			redeemed: total.redeemed + item.redeemed,
			expired: total.expired + item.expired,
			stock: total.stock + item.stock,
		}),
		{ awarded: 0, claimed: 0, attempts: 0, redeemed: 0, expired: 0, stock: 0 }
	)

const intervalDelta = (last: number, previous: number, higherIsBetter = true) => {
	const change = previous > 0 ? ((last - previous) / previous) * 100 : 0
	const isUp = change >= 0

	return {
		delta: `${Utils.formatSignedNumber(last)} this interval · ${isUp ? '+' : ''}${change.toFixed(0)}%`,
		deltaDirection: isUp ? ('up' as const) : ('down' as const),
		deltaTone: (isUp === higherIsBetter ? 'positive' : 'negative') as KpiTone,
	}
}

const pointsDelta = (current: number | null, previous: number | null) => {
	const change =
		current !== null && previous !== null ? Number((current - previous).toFixed(2)) : 0
	const isUp = change >= 0

	return {
		delta: `${isUp ? '' : '-'}${Math.abs(change).toFixed(2)} pp`,
		deltaDirection: isUp ? ('up' as const) : ('down' as const),
		deltaTone: (isUp ? 'positive' : 'negative') as KpiTone,
	}
}

export const buildKpis = ({
	partners,
	points,
	activeCount,
	attentionCount,
}: {
	partners: Partner[]
	points: ActivityPoint[]
	activeCount: number
	attentionCount: number
}): DashboardKpi[] => {
	const totals = sumPartnerMetrics(partners.map(Health.getPartnerMetrics))
	const last = points.at(-1) ?? { ...EMPTY_POINT, timestamp: '' }
	const previous = points.at(-2) ?? last

	const conversion = Utils.ratio(totals.claimed, totals.awarded)
	const previousConversion = Utils.ratio(
		totals.claimed - last.claimed,
		totals.awarded - last.awarded
	)
	const successRate = Utils.ratio(totals.claimed, totals.attempts)
	const previousSuccessRate = Utils.ratio(
		totals.claimed - last.claimed,
		totals.attempts - last.attempts
	)

	return [
		{
			id: 'awarded',
			label: 'Total awarded',
			value: Utils.formatNumber(totals.awarded),
			info: 'Vouchers awarded to customers across all partners',
			...intervalDelta(last.awarded, previous.awarded),
		},
		{
			id: 'claimed',
			label: 'Claimed',
			value: Utils.formatNumber(totals.claimed),
			info: 'Awarded vouchers that customers have claimed',
			...intervalDelta(last.claimed, previous.claimed),
		},
		{
			id: 'redeemed',
			label: 'Redeemed',
			value: Utils.formatNumber(totals.redeemed),
			info: 'Claimed vouchers that have been used at the partner',
			...intervalDelta(last.redeemed, previous.redeemed),
		},
		{
			id: 'expired',
			label: 'Expired',
			value: Utils.formatNumber(totals.expired),
			info: 'Claimed vouchers that expired before being used',
			...intervalDelta(last.expired, previous.expired, false),
		},
		{
			id: 'stock',
			label: 'Total stock',
			value: Utils.formatNumber(totals.stock),
			info: 'Vouchers still available to award',
			delta: `${Utils.formatSignedNumber(-last.awarded)} this interval`,
			deltaDirection: 'down',
			deltaTone: 'negative',
		},
		{
			id: 'conversion',
			label: 'Conversion',
			value: Utils.formatPercent(conversion),
			info: 'Claimed as a share of awarded',
			...pointsDelta(conversion, previousConversion),
		},
		{
			id: 'success',
			label: 'Success rate',
			value: Utils.formatPercent(successRate),
			info: 'Successful claims as a share of claim attempts',
			...pointsDelta(successRate, previousSuccessRate),
		},
		{ id: 'active', label: 'Active partners', value: String(activeCount) },
		{ id: 'attention', label: 'Need attention', value: String(attentionCount) },
	]
}

export const buildOutcomes = (partners: Partner[]): PartnerOutcome[] =>
	partners
		.filter(partner => Health.getVouchers(partner).length > 0)
		.map(partner => {
			const metrics = Health.getPartnerMetrics(partner)

			return {
				name: partner.name,
				redeemed: metrics.redeemed,
				unredeemed: Math.max(0, metrics.claimed - metrics.redeemed - metrics.expired),
				expired: metrics.expired,
			}
		})

export const buildStockByPartner = (partners: Partner[], thresholds: Thresholds): PartnerStock[] =>
	partners
		.filter(
			partner => Health.getVouchers(partner).length > 0 && !Health.isPartnerInactive(partner)
		)
		.map(partner => {
			const { stock, pool } = Health.getPartnerMetrics(partner)
			const percent = Utils.ratio(stock, pool) ?? 0

			return {
				ref: partner.ref,
				name: partner.name,
				percent,
				detail: `${Utils.formatNumber(stock)} / ${Utils.formatNumber(pool)}`,
				tone:
					percent < thresholds.stock_critical
						? 'critical'
						: percent < thresholds.stock_warning
							? 'warning'
							: 'healthy',
			}
		})
