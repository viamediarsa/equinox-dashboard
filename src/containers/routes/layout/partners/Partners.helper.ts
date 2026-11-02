import { Health, type PartnerStatus } from '@/utils/Health'
import type { CreatePartnerPayload, Partner } from '@/redux/types/Partner.type'
import type { Thresholds } from '@/redux/types/Settings.type'
import type { AddPartnerErrors } from '@/components/shared/add-partner-sheet/AddPartnerSheet.component'
import {
	EMPTY_PARTNER_SETTINGS,
	validatePartnerSettings,
} from '@/components/shared/partner-settings-form/PartnerSettingsForm.helper'

export type PartnerViewMode = 'table' | 'cards'
export type PartnerFilter = 'all' | PartnerStatus
export type PartnerSortKey =
	| 'status'
	| 'name'
	| 'types'
	| 'awarded'
	| 'claimed'
	| 'redeemed'
	| 'stock'
	| 'conversion'
	| 'successRate'
	| 'lastClaimedAt'
export type SortDirection = 'asc' | 'desc'

export type PartnerRow = {
	ref: string
	name: string
	status: PartnerStatus
	issueSummary: string | null
	types: number
	isConfigured: boolean
	awarded: number
	claimed: number
	redeemed: number
	stock: number
	stockPercent: number | null
	conversion: number | null
	successRate: number | null
	lastClaimedAt: string | null
}

export const partnerFilters: { id: PartnerFilter; label: string }[] = [
	{ id: 'all', label: 'All' },
	{ id: 'critical', label: 'Critical' },
	{ id: 'warning', label: 'Warning' },
	{ id: 'healthy', label: 'Healthy' },
	{ id: 'inactive', label: 'Inactive' },
	{ id: 'unconfigured', label: 'Not configured' },
]

export const partnerColumns: { key: PartnerSortKey; label: string; numeric?: boolean }[] = [
	{ key: 'status', label: 'Status' },
	{ key: 'name', label: 'Partner' },
	{ key: 'types', label: 'Types', numeric: true },
	{ key: 'awarded', label: 'Awarded', numeric: true },
	{ key: 'claimed', label: 'Claimed', numeric: true },
	{ key: 'redeemed', label: 'Redeemed', numeric: true },
	{ key: 'stock', label: 'Stock', numeric: true },
	{ key: 'conversion', label: 'Conv.', numeric: true },
	{ key: 'successRate', label: 'Success', numeric: true },
	{ key: 'lastClaimedAt', label: 'Last claimed' },
]

const STATUS_ORDER: Record<PartnerStatus, number> = {
	critical: 0,
	warning: 1,
	healthy: 2,
	inactive: 3,
	unconfigured: 4,
}

export const toPartnerRow = (partner: Partner, thresholds: Thresholds): PartnerRow => {
	const issues = Health.getPartnerIssues(partner, thresholds)
	const metrics = Health.getPartnerMetrics(partner)
	const topIssue = issues[0]

	return {
		ref: partner.ref,
		name: partner.name,
		status: Health.getPartnerStatus(partner, issues),
		issueSummary: topIssue ? `${topIssue.voucher_name}: ${topIssue.message}` : null,
		types: metrics.voucherCount,
		isConfigured: metrics.voucherCount > 0,
		awarded: metrics.awarded,
		claimed: metrics.claimed,
		redeemed: metrics.redeemed,
		stock: metrics.stock,
		stockPercent: metrics.pool > 0 ? (metrics.stock / metrics.pool) * 100 : null,
		conversion: metrics.conversion,
		successRate: metrics.successRate,
		lastClaimedAt: metrics.lastClaimedAt,
	}
}

export const sortPartnerRows = (
	rows: PartnerRow[],
	key: PartnerSortKey,
	direction: SortDirection
): PartnerRow[] => {
	const factor = direction === 'asc' ? 1 : -1

	const valueOf = (row: PartnerRow): number | string => {
		if (key === 'status') return STATUS_ORDER[row.status]
		if (key === 'name') return row.name.toLowerCase()
		if (key === 'lastClaimedAt') return row.lastClaimedAt ?? ''
		return row[key] ?? -1
	}

	return [...rows].sort((a, b) => {
		const left = valueOf(a)
		const right = valueOf(b)
		if (left === right) return a.name.localeCompare(b.name)
		return left > right ? factor : -factor
	})
}

export const EMPTY_NEW_PARTNER: CreatePartnerPayload = {
	ref: '',
	name: '',
	currency: 'ZAR',
	...EMPTY_PARTNER_SETTINGS,
}

const REF_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const validateNewPartner = (
	partner: CreatePartnerPayload,
	existingRefs: string[]
): AddPartnerErrors => {
	const errors: AddPartnerErrors = { ...validatePartnerSettings(partner) }

	if (!REF_PATTERN.test(partner.ref)) {
		errors.ref = 'Use lowercase letters, numbers and dashes'
	} else if (existingRefs.includes(partner.ref)) {
		errors.ref = 'A partner with this ref already exists'
	}

	if (partner.name.trim().length === 0) errors.name = 'Name is required'
	if (!/^[A-Z]{3}$/.test(partner.currency)) errors.currency = 'Use a 3-letter currency code'

	return errors
}
