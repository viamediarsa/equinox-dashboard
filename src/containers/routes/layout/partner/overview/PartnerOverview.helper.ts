import type { Partner, Voucher, VoucherKind } from '@/redux/types/Partner.type'
import type { Thresholds } from '@/redux/types/Settings.type'
import { ALL_FILTER } from '@/hooks/useListFilter'
import { Health } from '@/utils/Health'
import { Utils } from '@/utils/Utils'

export type StockFilter = 'active' | 'low' | 'out'

export type StockRow = {
	// Not `ref`: Recharts spreads each row onto its SVG shapes, where React reads `ref`.
	voucherRef: string
	name: string
	group: string
	stock: number
	issued: number
	stockFilters: StockFilter[]
}

export const STOCK_FILTER_OPTIONS = [
	{ id: ALL_FILTER, label: 'All vouchers' },
	{ id: 'active', label: 'Active' },
	{ id: 'low', label: 'Low stock' },
	{ id: 'out', label: 'Out of stock' },
]

// One row per voucher, tagged with the stock filters it matches. Low stock uses the warning
// threshold from Settings.
export const buildStockRows = (partner: Partner, thresholds: Thresholds): StockRow[] =>
	partner.groups.flatMap(group =>
		group.vouchers.map(voucher => {
			const percent = Health.getVoucherMetrics(voucher).stockPercent
			const isOut = voucher.pool > 0 && voucher.stock <= 0
			const isLow = !isOut && percent !== null && percent < thresholds.stock_warning
			const stockFilters: StockFilter[] = []

			if (voucher.status === 'active') stockFilters.push('active')
			if (isLow) stockFilters.push('low')
			if (isOut) stockFilters.push('out')

			return {
				voucherRef: voucher.ref,
				name: voucher.name,
				group: group.name,
				stock: voucher.stock,
				issued: voucher.awarded,
				stockFilters,
			}
		})
	)

export type RewardSegment = {
	id: VoucherKind
	label: string
	groups: { title: string; rows: { label: string; value: string; tone?: string }[] }[]
}

export type RewardSummaryCard = {
	label: string
	value: string
}

const SEGMENT_LABELS: Record<VoucherKind, string> = {
	voucher: 'Lifestyle vouchers',
	bundle: 'Other rewards (bundles)',
}

const sum = (vouchers: Voucher[], key: keyof Voucher) =>
	vouchers.reduce((total, voucher) => total + (voucher[key] as number), 0)

const stockTone = (percent: number | null) =>
	percent === null
		? undefined
		: percent < 25
			? 'text-critical'
			: percent < 50
				? 'text-warning'
				: 'text-healthy'

export const buildRewardSummaryCards = (partner: Partner): RewardSummaryCard[] => {
	const vouchers = Health.getVouchers(partner)
	const ofKind = (kind: VoucherKind) => vouchers.filter(voucher => voucher.kind === kind)

	return [
		{ label: 'Voucher stock', value: Utils.formatFullNumber(sum(ofKind('voucher'), 'stock')) },
		{ label: 'Bundles stock', value: Utils.formatFullNumber(sum(ofKind('bundle'), 'stock')) },
		{ label: 'Claimed rewards', value: Utils.formatFullNumber(sum(vouchers, 'claimed')) },
		{ label: 'Available rewards', value: Utils.formatFullNumber(sum(vouchers, 'pool')) },
	]
}

export const buildRewardSegments = (partner: Partner): RewardSegment[] => {
	const vouchers = Health.getVouchers(partner)

	return (['voucher', 'bundle'] as const).map(kind => {
		const list = vouchers.filter(voucher => voucher.kind === kind)
		const stock = sum(list, 'stock')
		const pool = sum(list, 'pool')
		const awarded = sum(list, 'awarded')
		const claimed = sum(list, 'claimed')
		const stockPercent = Utils.ratio(stock, pool)
		const revenue = list.reduce((total, voucher) => total + voucher.redeemed * voucher.value, 0)

		return {
			id: kind,
			label: SEGMENT_LABELS[kind],
			groups: [
				{
					title: 'Stats',
					rows: [
						{ label: 'Total types', value: String(list.length) },
						{ label: 'Total stock', value: Utils.formatFullNumber(stock) },
						{ label: 'Total awarded', value: Utils.formatFullNumber(awarded) },
						{
							label: 'Allocations used',
							value: Utils.formatFullNumber(sum(list, 'allocations_used')),
						},
					],
				},
				{
					title: 'Claims & success',
					rows: [
						{ label: 'Total claimed', value: Utils.formatFullNumber(claimed) },
						{
							label: 'Claim attempts',
							value: Utils.formatFullNumber(sum(list, 'attempts')),
						},
						{
							label: 'Success rate',
							value: Utils.formatPercent(Utils.ratio(claimed, sum(list, 'attempts'))),
						},
						{
							label: 'Total revenue',
							value: Utils.formatCurrency(revenue, partner.currency),
						},
					],
				},
				{
					title: 'Status',
					rows: [
						{ label: 'Live', value: Utils.formatFullNumber(sum(list, 'live')) },
						{ label: 'Redeemed', value: Utils.formatFullNumber(sum(list, 'redeemed')) },
						{ label: 'Expired', value: Utils.formatFullNumber(sum(list, 'expired')) },
						{
							label: 'Active types',
							value: String(
								list.filter(voucher => voucher.status === 'active').length
							),
						},
					],
				},
				{
					title: 'Performance',
					rows: [
						{
							label: 'Stock level',
							value: Utils.formatPercent(stockPercent),
							tone: stockTone(stockPercent),
						},
						{
							label: 'Claim rate',
							value: Utils.formatPercent(Utils.ratio(claimed, awarded)),
						},
						{
							label: 'Redemption rate',
							value: Utils.formatPercent(Utils.ratio(sum(list, 'redeemed'), claimed)),
						},
						{
							label: 'Expiry rate',
							value: Utils.formatPercent(Utils.ratio(sum(list, 'expired'), awarded)),
						},
					],
				},
			],
		}
	})
}
