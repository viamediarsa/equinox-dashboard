import { format } from 'date-fns'
import type { CustomerReward, CustomerRewardStatus } from '@/redux/types/Customer.type'
import type { Partner } from '@/redux/types/Partner.type'
import { ALL_FILTER } from '@/hooks/useListFilter'
import { Utils } from '@/utils/Utils'

export type AwardableVoucher = {
	ref: string
	name: string
	available: number
	category: string
	group: string
	validUntil: string
}

export const STATUS_TONES: Record<CustomerRewardStatus, string> = {
	AWARDED: 'border-chart-4/40 bg-accent text-accent-foreground',
	PROVISIONED: 'border-primary/40 bg-accent text-accent-foreground',
	CLAIMED: 'border-healthy/30 bg-healthy-soft text-healthy',
	REDEEMED: 'border-healthy/30 bg-healthy-soft text-healthy',
	EXPIRED: 'border-inactive/30 bg-inactive-soft text-inactive',
	FAILED: 'border-critical/30 bg-critical-soft text-critical',
}

export const REWARD_STATUS_OPTIONS = [
	{ id: ALL_FILTER, label: 'All statuses' },
	...(Object.keys(STATUS_TONES) as CustomerRewardStatus[]).map(status => ({
		id: status,
		label: status.charAt(0) + status.slice(1).toLowerCase(),
	})),
]

export const rewardSearchText = (reward: CustomerReward) =>
	[reward.properties.description, reward.voucher_ref, reward.ref, reward.properties.group].join(
		' '
	)

export const normalizeMsisdn = (value: string): string => {
	const digitsOnly = value.replace(/[^0-9]/g, '')

	if (digitsOnly.startsWith('0') && digitsOnly.length === 10) return `27${digitsOnly.slice(1)}`
	return digitsOnly
}

export const isValidMsisdn = (msisdn: string): boolean => /^27[0-9]{9}$/.test(msisdn)

export const formatMsisdn = (msisdn: string): string =>
	isValidMsisdn(msisdn)
		? `+27 ${msisdn.slice(2, 4)} ${msisdn.slice(4, 7)} ${msisdn.slice(7)}`
		: msisdn

export const formatRewardDate = (iso: string | null) =>
	iso ? format(new Date(iso), 'yyyy-MM-dd') : '—'

export const getAwardableVouchers = (partner: Partner | null): AwardableVoucher[] =>
	(partner?.groups ?? [])
		.flatMap(group =>
			group.vouchers
				.filter(voucher => voucher.status === 'active' && voucher.stock > 0)
				.map(voucher => ({
					ref: voucher.ref,
					name: voucher.name,
					available: voucher.stock,
					category: group.category,
					group: group.name,
					validUntil: `Valid until ${Utils.formatDate(voucher.end_at)}`,
				}))
		)
		.sort((a, b) => a.name.localeCompare(b.name))

export const rewardDetailRows = (reward: CustomerReward) => [
	{ label: 'Description', value: reward.properties.description },
	{ label: 'Status', value: reward.status },
	{ label: 'Validity', value: reward.properties.validity },
	{ label: 'Discount', value: reward.properties.discount },
	{ label: 'Discounted price', value: reward.properties.discounted_price },
	{ label: 'Price', value: reward.properties.price },
	{ label: 'Value', value: reward.properties.value },
	{ label: 'Type', value: reward.properties.type },
	{ label: 'Category', value: reward.properties.category },
	{ label: 'Group', value: reward.properties.group },
	{ label: 'Voucher ref', value: reward.voucher_ref },
	{ label: 'Reward ref', value: reward.ref },
	{ label: 'Awarded', value: formatRewardDate(reward.awarded_at) },
	{ label: 'Claimed', value: formatRewardDate(reward.claimed_at) },
	{ label: 'Redeemed', value: formatRewardDate(reward.redeemed_at) },
]
