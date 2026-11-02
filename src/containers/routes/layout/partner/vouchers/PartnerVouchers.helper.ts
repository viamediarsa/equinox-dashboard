import { addDays, format } from 'date-fns'
import type { Issue } from '@/redux/types/Alert.type'
import type {
	CreateVoucherPayload,
	Partner,
	Voucher,
	VoucherStatus,
} from '@/redux/types/Partner.type'
import type {
	VoucherForm,
	VoucherFormErrors,
} from '@/components/shared/create-voucher-dialog/CreateVoucherDialog.component'
import type { AllocationForm } from '@/components/shared/voucher-details-sheet/VoucherDetailsSheet.component'
import { ALL_FILTER } from '@/hooks/useListFilter'
import { Health } from '@/utils/Health'
import { Utils } from '@/utils/Utils'

export type VoucherHealth = 'critical' | 'warning' | 'healthy' | 'inactive'

export type VoucherView = {
	ref: string
	name: string
	status: VoucherStatus
	health: VoucherHealth
	issues: string[]
	stock: number
	stockLabel: string
	stockPercent: number | null
	startLabel: string
	endLabel: string
	lastClaimedLabel: string
	lastRedeemedLabel: string
	stats: { label: string; value: string; info: string }[]
}

export type VoucherGroupView = {
	id: string
	category: string
	name: string
	isExcludedFromConversion: boolean
	health: VoucherHealth
	hasActiveVouchers: boolean
	vouchers: VoucherView[]
}

const HEALTH_ORDER: VoucherHealth[] = ['critical', 'warning', 'healthy', 'inactive']

const formatEndLabel = (voucher: Voucher) => {
	const days = Utils.daysUntil(voucher.end_at)
	const span = Utils.formatHours(Math.abs(days) * 24)
	const relative = days > 0 ? `ends in ${span}` : days === 0 ? 'ends today' : `ended ${span} ago`

	return `${Utils.formatDate(voucher.end_at)} · ${relative}`
}

const toVoucherView = (voucher: Voucher, issues: Issue[]): VoucherView => {
	const metrics = Health.getVoucherMetrics(voucher)
	const voucherIssues = issues.filter(issue => issue.voucher_ref === voucher.ref)

	const health: VoucherHealth =
		voucher.status !== 'active'
			? 'inactive'
			: voucherIssues.some(issue => issue.severity === 'critical')
				? 'critical'
				: voucherIssues.length > 0
					? 'warning'
					: 'healthy'

	return {
		ref: voucher.ref,
		name: voucher.name,
		status: voucher.status,
		health,
		issues: voucherIssues.map(issue => issue.message),
		stock: voucher.stock,
		stockLabel: `${Utils.formatNumber(voucher.stock)} / ${Utils.formatNumber(voucher.pool)} (${Utils.formatPercent(metrics.stockPercent)})`,
		stockPercent: metrics.stockPercent,
		startLabel: Utils.formatDate(voucher.start_at),
		endLabel: formatEndLabel(voucher),
		lastClaimedLabel: Utils.formatRelative(voucher.last_claimed_at),
		lastRedeemedLabel: Utils.formatRelative(voucher.last_redeemed_at),
		stats: [
			{
				label: 'Awarded',
				value: Utils.formatFullNumber(voucher.awarded),
				info: 'Vouchers awarded to customers',
			},
			{
				label: 'Claimed',
				value: Utils.formatFullNumber(voucher.claimed),
				info: 'Awarded vouchers claimed by customers',
			},
			{
				label: 'Attempts',
				value: Utils.formatFullNumber(voucher.attempts),
				info: 'Claim attempts, including failures',
			},
			{
				label: 'Redeemed',
				value: Utils.formatFullNumber(voucher.redeemed),
				info: 'Claimed vouchers used at the partner',
			},
			{
				label: 'Expired',
				value: Utils.formatFullNumber(voucher.expired),
				info: 'Claimed vouchers that expired unused',
			},
			{
				label: 'Live',
				value: Utils.formatFullNumber(voucher.live),
				info: 'Claimed vouchers that are still valid',
			},
			{
				label: 'Conversion',
				value: Utils.formatPercent(metrics.conversion),
				info: 'Claimed ÷ awarded',
			},
			{
				label: 'Success',
				value: Utils.formatPercent(metrics.successRate),
				info: 'Claimed ÷ attempts',
			},
			{
				label: 'Redemption',
				value: Utils.formatPercent(metrics.redemptionRate),
				info: 'Redeemed ÷ claimed',
			},
			{
				label: 'Expiry',
				value: Utils.formatPercent(metrics.expiryRate),
				info: 'Expired ÷ claimed',
			},
		],
	}
}

export const buildVoucherGroups = (partner: Partner, issues: Issue[]): VoucherGroupView[] =>
	partner.groups.map(group => {
		const vouchers = group.vouchers.map(voucher => toVoucherView(voucher, issues))
		const health =
			HEALTH_ORDER.find(level => vouchers.some(voucher => voucher.health === level)) ??
			'inactive'

		return {
			id: group.id,
			category: group.category,
			name: group.name,
			isExcludedFromConversion: group.excluded_from_conversion,
			health,
			hasActiveVouchers: group.vouchers.some(voucher => voucher.status === 'active'),
			vouchers,
		}
	})

export const VOUCHER_HEALTH_OPTIONS = [
	{ id: ALL_FILTER, label: 'All health' },
	{ id: 'critical', label: 'Critical' },
	{ id: 'warning', label: 'Warning' },
	{ id: 'healthy', label: 'Healthy' },
	{ id: 'inactive', label: 'Inactive' },
]

// Keeps vouchers whose name or ref matches the search, or every voucher of a group whose name
// matches, then applies the health filter. Groups left without vouchers are dropped.
export const filterVoucherGroups = (
	groups: VoucherGroupView[],
	search: string,
	health: string
): VoucherGroupView[] => {
	const query = search.trim().toLowerCase()
	const matches = (text: string) => text.toLowerCase().includes(query)

	return groups.flatMap(group => {
		const isGroupMatch = !query || matches(group.name) || matches(group.category)
		const vouchers = group.vouchers.filter(
			voucher =>
				(isGroupMatch || matches(voucher.name) || matches(voucher.ref)) &&
				(health === ALL_FILTER || voucher.health === health)
		)

		return vouchers.length > 0 ? [{ ...group, vouchers }] : []
	})
}

export const countVouchers = (groups: VoucherGroupView[]) =>
	groups.reduce((total, group) => total + group.vouchers.length, 0)

export const emptyVoucherForm = (groupId: string, campaignRef: string): VoucherForm => ({
	group_id: groupId,
	name: '',
	kind: 'voucher',
	campaign_ref: campaignRef,
	market_value: '20.00',
	user_cost: '0.00',
	partner_cost: '20.00',
	validity: '7',
	validity_unit: 'day',
	claimable_hours: '24',
})

export const parseVoucherForm = (
	form: VoucherForm
): { voucher: CreateVoucherPayload | null; errors: VoucherFormErrors } => {
	const errors: VoucherFormErrors = {}
	const toNumber = (key: keyof VoucherForm, isWhole = false) => {
		const value = Number(form[key])
		const isValid =
			String(form[key]).trim() !== '' &&
			Number.isFinite(value) &&
			value >= 0 &&
			(!isWhole || Number.isInteger(value))

		if (!isValid) errors[key] = isWhole ? 'Enter a whole number' : 'Enter an amount'
		return value
	}

	if (!form.group_id) errors.group_id = 'Select a type group'
	if (!form.campaign_ref) errors.campaign_ref = 'Select a campaign'
	if (form.name.trim().length === 0) errors.name = 'Name is required'

	const voucher: CreateVoucherPayload = {
		group_id: form.group_id,
		name: form.name.trim(),
		kind: form.kind,
		campaign_ref: form.campaign_ref,
		market_value: toNumber('market_value'),
		user_cost: toNumber('user_cost'),
		partner_cost: toNumber('partner_cost'),
		validity: toNumber('validity', true),
		validity_unit: form.validity_unit,
		claimable_hours: toNumber('claimable_hours', true),
	}

	if (!errors.validity && voucher.validity === 0) errors.validity = 'Must be at least 1'

	return Object.keys(errors).length > 0 ? { voucher: null, errors } : { voucher, errors }
}

export const emptyAllocationForm = (): AllocationForm => {
	const today = new Date()

	return {
		start_at: format(today, 'yyyy-MM-dd'),
		end_at: format(addDays(today, 30), 'yyyy-MM-dd'),
		available: '100',
		is_unlimited: false,
	}
}

export const validateAllocationForm = (form: AllocationForm): string | null => {
	if (!form.start_at || !form.end_at) return 'Choose a start and end date.'
	if (form.end_at <= form.start_at) return 'The end date must be after the start date.'

	const available = Number(form.available)
	if (!form.is_unlimited && (!Number.isInteger(available) || available <= 0)) {
		return 'Enter how many vouchers are available, or mark it unlimited.'
	}

	return null
}

const CSV_COLUMNS: { header: string; value: (voucher: Voucher, group: string) => string }[] = [
	{ header: 'category', value: (_, group) => group.split('|')[0] },
	{ header: 'groupName', value: (_, group) => group.split('|')[1] },
	{ header: 'reference', value: voucher => voucher.ref },
	{ header: 'description', value: voucher => voucher.name },
	{ header: 'kind', value: voucher => voucher.kind },
	{ header: 'awarded', value: voucher => String(voucher.awarded) },
	{ header: 'claimed', value: voucher => String(voucher.claimed) },
	{ header: 'stock', value: voucher => String(voucher.stock) },
	{ header: 'available', value: voucher => String(voucher.pool) },
	{
		header: 'successRate',
		value: voucher => Utils.formatPercent(Utils.ratio(voucher.claimed, voucher.attempts)),
	},
	{
		header: 'conversion',
		value: voucher => Utils.formatPercent(Utils.ratio(voucher.claimed, voucher.awarded)),
	},
	{ header: 'status', value: voucher => voucher.status.toUpperCase() },
	{ header: 'rewardsLive', value: voucher => String(voucher.live) },
	{ header: 'validFrom', value: voucher => Utils.formatDate(voucher.start_at) },
	{ header: 'validTo', value: voucher => Utils.formatDate(voucher.end_at) },
	{
		header: 'lastClaimed',
		value: voucher =>
			voucher.last_claimed_at ? new Date(voucher.last_claimed_at).toLocaleString() : 'Never',
	},
]

const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`

export const buildVoucherCsv = (partner: Partner): string => {
	const rows = partner.groups.flatMap(group =>
		group.vouchers.map(voucher =>
			CSV_COLUMNS.map(column =>
				escapeCsv(column.value(voucher, `${group.category}|${group.name}`))
			).join(',')
		)
	)

	return [CSV_COLUMNS.map(column => column.header).join(','), ...rows].join('\n')
}

export const voucherCsvFilename = (partner: Partner) =>
	`${partner.name}_vouchers_${format(new Date(), 'yyyy-MM-dd')}.csv`
