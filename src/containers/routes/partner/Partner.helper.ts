import type { DashboardKpi } from '@/containers/routes/dashboard/Dashboard.helper'
import type { Partner } from '@/redux/types/Partner.type'
import { Health } from '@/utils/Health'
import { Utils } from '@/utils/Utils'

export type PartnerTabId = 'overview' | 'vouchers' | 'settings' | 'templates'

export const partnerTabs: { id: PartnerTabId; label: string }[] = [
	{ id: 'overview', label: 'Overview' },
	{ id: 'vouchers', label: 'Vouchers' },
	{ id: 'settings', label: 'Settings' },
	{ id: 'templates', label: 'Messaging templates' },
]

export const isPartnerTab = (value: string | null): value is PartnerTabId =>
	partnerTabs.some(tab => tab.id === value)

export const buildPartnerKpis = (partner: Partner): DashboardKpi[] => {
	const metrics = Health.getPartnerMetrics(partner)

	return [
		{
			id: 'awarded',
			label: 'Awarded',
			value: Utils.formatNumber(metrics.awarded),
			info: 'Vouchers awarded to customers',
		},
		{
			id: 'claimed',
			label: 'Claimed',
			value: Utils.formatNumber(metrics.claimed),
			info: 'Awarded vouchers that customers have claimed',
		},
		{
			id: 'redeemed',
			label: 'Redeemed',
			value: Utils.formatNumber(metrics.redeemed),
			info: 'Claimed vouchers used at the partner',
		},
		{
			id: 'expired',
			label: 'Expired',
			value: Utils.formatNumber(metrics.expired),
			info: 'Claimed vouchers that expired unused',
		},
		{
			id: 'stock',
			label: 'Stock',
			value: Utils.formatNumber(metrics.stock),
			info: 'Vouchers still available to award',
		},
		{
			id: 'conversion',
			label: 'Conversion',
			value: Utils.formatPercent(metrics.conversion),
			info: 'Claimed as a share of awarded (excludes groups marked as excluded)',
		},
		{
			id: 'success',
			label: 'Success rate',
			value: Utils.formatPercent(metrics.successRate),
			info: 'Successful claims as a share of claim attempts',
		},
		{
			id: 'revenue',
			label: 'Revenue',
			value: Utils.formatCurrency(metrics.revenue, partner.currency),
		},
	]
}
