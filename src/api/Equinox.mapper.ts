import type {
	Allocation,
	Partner,
	PartnerSettings,
	PartnerTemplate,
	StockReportRow,
	TemplateType,
	ValidityUnit,
	Voucher,
	VoucherGroup,
	VoucherStatus,
} from '@/redux/types/Partner.type'
import type { Campaign, CampaignPayload } from '@/redux/types/Campaign.type'
import type { CustomerReward, CustomerRewardStatus } from '@/redux/types/Customer.type'
import type { ActivityEvent, ActivityPoint } from '@/redux/types/Dashboard.type'
import type {
	EquinoxAllocation,
	EquinoxAllocationStockRow,
	EquinoxCampaign,
	EquinoxCampaignResponse,
	EquinoxCampaignPayload,
	EquinoxPartnerResponse,
	EquinoxProperty,
	EquinoxProvisionErrorReward,
	EquinoxRenderedTypeProperties,
	EquinoxReward,
	EquinoxRewardsMetric,
	EquinoxRewardType,
	EquinoxTemplate,
	EquinoxTypeDetailResponse,
	EquinoxUpdatePartnerPayload,
	EquinoxUserRewardsResponse,
} from './Equinox.type'

const VALIDITY_UNITS: ValidityUnit[] = ['day', 'week', 'month', 'year']
const REWARD_STATUSES: CustomerRewardStatus[] = [
	'AWARDED',
	'PROVISIONED',
	'CLAIMED',
	'REDEEMED',
	'EXPIRED',
	'FAILED',
]
const RECENT_LIMIT = 8

const toNumber = (value: string | number | undefined, fallback = 0): number => {
	const parsed = typeof value === 'number' ? value : parseFloat(value ?? '')
	return Number.isFinite(parsed) ? parsed : fallback
}

const toIsoOrNull = (value: string | undefined): string | null => {
	if (!value) return null
	const date = new Date(value)
	return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const isTruthy = (value: string | undefined) => /^(true|1|yes|on)$/i.test(value ?? '')

const findProperty = (properties: EquinoxProperty[], pattern: RegExp) =>
	properties.find(item => pattern.test(item.name))?.value

const parseTypeProperties = (
	properties: EquinoxRewardType['properties']
): EquinoxRenderedTypeProperties => {
	if (!properties) return {}
	if (typeof properties === 'object') return properties

	try {
		return JSON.parse(properties) as EquinoxRenderedTypeProperties
	} catch {
		return {}
	}
}

const toVoucherStatus = (status: string): VoucherStatus => {
	if (status === 'ACTIVE') return 'active'
	if (status === 'EXPIRED') return 'expired'
	return 'paused'
}

export class EquinoxMapper {
	// Equinox: `available` is what is left to award, `stock` is the total loaded.
	static toAllocation = (allocation: EquinoxAllocation): Allocation => ({
		ref: allocation.ref,
		start_at: toIsoOrNull(allocation.startAt) ?? '',
		end_at: toIsoOrNull(allocation.endAt) ?? '',
		strategy: allocation.strategy,
		available: allocation.stock,
		stock: allocation.available,
		awarded: allocation.awarded,
		claimed: allocation.claimed,
		attempts: allocation.claimedAttempts,
		redeemed: allocation.redeemed,
		expired: allocation.expired,
		live: allocation.rewardsLive,
	})

	static toVoucher = (
		type: EquinoxRewardType,
		detail?: EquinoxTypeDetailResponse,
		provisionErrors = 0
	): Voucher => {
		const rendered = parseTypeProperties(type.properties)
		const allocations = (detail?.allocations ?? []).map(EquinoxMapper.toAllocation)
		const marketValue = toNumber(detail?.type?.marketValue, toNumber(rendered.price))
		const validityUnit = detail?.type?.validityUnit as ValidityUnit
		const latestAllocationEnd = allocations
			.map(item => item.end_at)
			.filter(Boolean)
			.sort()
			.at(-1)

		return {
			ref: type.ref,
			name: type.description || rendered.description || type.ref,
			kind: /bundle/i.test(rendered.type ?? '') ? 'bundle' : 'voucher',
			value: toNumber(rendered.value, marketValue),
			market_value: marketValue,
			user_cost: toNumber(detail?.type?.userCost),
			partner_cost: toNumber(detail?.type?.partnerCost),
			validity: detail?.type?.validity ?? 0,
			validity_unit: VALIDITY_UNITS.includes(validityUnit) ? validityUnit : 'day',
			claimable_hours: detail?.type?.claimableHours ?? 0,
			campaign_ref: findProperty(detail?.properties ?? [], /\[campaignId\]$/) ?? '',
			allocations_used: allocations.length,
			allocations,
			status: toVoucherStatus(type.status),
			stock: type.available,
			pool: type.stock,
			awarded: type.awarded,
			claimed: type.claimed,
			attempts: type.claimedAttempts,
			redeemed: type.redeemed,
			expired: type.expired,
			live: type.rewardsLive,
			start_at: toIsoOrNull(type.startAt) ?? allocations[0]?.start_at ?? '',
			end_at: toIsoOrNull(type.endAt) ?? latestAllocationEnd ?? '',
			last_claimed_at: toIsoOrNull(type.lastClaimedAt),
			last_redeemed_at: toIsoOrNull(type.lastRedeemedAt),
			provision_errors: provisionErrors,
		}
	}

	static toTemplate = (template: EquinoxTemplate): PartnerTemplate => ({
		ref: String(template.ref),
		type: template.type as TemplateType,
		value: template.value,
	})

	// `typeDetails` and `provisionErrors` are keyed by type ref; vouchers without a detail fall
	// back to overview data.
	static toPartner = (
		response: EquinoxPartnerResponse,
		typeDetails: Record<string, EquinoxTypeDetailResponse>,
		provisionErrors: Record<string, number> = {}
	): Partner => {
		const properties = response.properties ?? []

		const groups: VoucherGroup[] = (response.rewards?.categories ?? []).flatMap(category =>
			(category.typeGroups ?? []).map(typeGroup => ({
				id: typeGroup.ref,
				category: category.name,
				name: typeGroup.name,
				excluded_from_conversion: Boolean(category.excludeConversion),
				vouchers: (typeGroup.types ?? []).map(type =>
					EquinoxMapper.toVoucher(type, typeDetails[type.ref], provisionErrors[type.ref])
				),
			}))
		)

		return {
			ref: response.partner.ref,
			name: response.partner.name,
			currency: response.partner.currency || 'ZAR',
			properties: {
				reminders: isTruthy(findProperty(properties, /reminder/i)),
				commerce: (response.commerce?.categories ?? []).length > 0,
				services: isTruthy(findProperty(properties, /service/i)),
			},
			ussd: findProperty(properties, /ussd/i) ?? '',
			terms_url: findProperty(properties, /terms/i) ?? '',
			groups,
			templates: (response.templates ?? []).map(EquinoxMapper.toTemplate),
		}
	}

	// Equinox requires the name and currency on every update, so both are sent back unchanged.
	static fromPartnerSettings = (
		partner: Pick<Partner, 'name' | 'currency'>,
		settings: PartnerSettings
	): EquinoxUpdatePartnerPayload => ({
		name: partner.name,
		currency: partner.currency,
		properties: {
			featureReminders: String(settings.properties.reminders),
			featureCommerce: String(settings.properties.commerce),
			featureServices: String(settings.properties.services),
			ussd: settings.ussd,
			termsAndConditions: settings.terms_url,
		},
	})

	static countProvisionErrors = (
		rewards: EquinoxProvisionErrorReward[]
	): Record<string, number> =>
		rewards.reduce<Record<string, number>>((counts, reward) => {
			counts[reward.typeRef] = (counts[reward.typeRef] ?? 0) + 1
			return counts
		}, {})

	static toStockReportRow = (row: EquinoxAllocationStockRow): StockReportRow => ({
		voucher_ref: row.voucherRef,
		voucher_name: row.description,
		voucher_group: row.voucherGroup,
		voucher_value: toNumber(row.voucherValue),
		allocation_status: row.allocationStatus,
		allocation_start: toIsoOrNull(row.alocationStart),
		allocation_end: toIsoOrNull(row.alocationEnd),
		stock_allocated: toNumber(row.stockAllocated),
		stock_available: toNumber(row.currentStockAvailable),
		awarded: toNumber(row.awarded),
		provisioned: toNumber(row.provisioned),
		redeemed: toNumber(row.instoreRedeemed),
		redeem_percentage: toNumber(row.redeemPercentage),
		expired: toNumber(row.expired),
		live: toNumber(row.live),
		last_provisioned_at: toIsoOrNull(row.lastProvisionedAt ?? undefined),
		last_redeemed_at: toIsoOrNull(row.lastInstoreRedeemedAt ?? undefined),
	})

	static toCampaign = (campaign: EquinoxCampaign): Campaign => ({
		ref: campaign.ref,
		name: campaign.name,
		start_at: toIsoOrNull(campaign.startAt),
		end_at: toIsoOrNull(campaign.endAt),
		conversion: campaign.conversion,
		is_default: Boolean(campaign.default),
		// The list has no properties; toCampaignDetail fills them in from the single-campaign route.
		properties: { grand_prize: '', terms_url: '' },
	})

	// GET /partners/:partner/campaigns/:campaign: the campaign plus its properties.
	static toCampaignDetail = (response: EquinoxCampaignResponse): Campaign => {
		const properties = response.properties ?? []

		return {
			...EquinoxMapper.toCampaign(response.campaign),
			properties: {
				grand_prize: findProperty(properties, /grand/i) ?? '',
				terms_url: findProperty(properties, /terms/i) ?? '',
			},
		}
	}

	static fromCampaignPayload = (campaign: CampaignPayload): EquinoxCampaignPayload => ({
		name: campaign.name,
		startAt: campaign.start_at,
		endAt: campaign.end_at,
		properties: {
			grandPrize: campaign.properties.grand_prize,
			termsAndConditions: campaign.properties.terms_url,
		},
	})

	static toCustomerReward = (reward: EquinoxReward, partnerRef: string): CustomerReward => {
		const properties = reward.type?.properties ?? {}
		const status = reward.status.toUpperCase() as CustomerRewardStatus

		return {
			ref: reward.ref,
			partner_ref: partnerRef,
			voucher_ref: reward.type?.ref ?? '',
			status: REWARD_STATUSES.includes(status) ? status : 'AWARDED',
			awarded_at: toIsoOrNull(reward.awardedAt),
			claimed_at: toIsoOrNull(reward.claimedAt),
			redeemed_at: toIsoOrNull(reward.redeemedAt),
			properties: {
				description: properties.description ?? '',
				validity: properties.validity ?? '',
				discount: properties.discount ?? '',
				discounted_price: properties.discountedPrice ?? '',
				price: properties.price ?? '',
				value: properties.value ?? '',
				type: properties.type ?? '',
				category: properties.category ?? '',
				group: properties.group ?? '',
			},
		}
	}

	static toCustomerRewards = (
		response: EquinoxUserRewardsResponse,
		partnerRef: string
	): CustomerReward[] =>
		(response.categories ?? [])
			.flatMap(category => category.typeGroups ?? [])
			.flatMap(typeGroup => typeGroup.rewards ?? [])
			.map(reward => EquinoxMapper.toCustomerReward(reward, partnerRef))

	// Sums the raw metrics rows into `buckets` fixed-size buckets ending at the current one.
	static toActivityPoints = (
		metrics: EquinoxRewardsMetric[],
		bucketMinutes: number,
		buckets: number,
		now: Date = new Date()
	): ActivityPoint[] => {
		const bucketMs = bucketMinutes * 60_000
		const lastBucket = Math.floor(now.getTime() / bucketMs) * bucketMs
		const firstBucket = lastBucket - (buckets - 1) * bucketMs

		const points: ActivityPoint[] = Array.from({ length: buckets }, (_, index) => ({
			timestamp: new Date(firstBucket + index * bucketMs).toISOString(),
			awarded: 0,
			claimed: 0,
			redeemed: 0,
			expired: 0,
			attempts: 0,
			reminders: 0,
			api_rejected: 0,
			auto_provision_errors: 0,
		}))

		for (const metric of metrics) {
			const time = new Date(metric.localTimestamp).getTime()
			if (Number.isNaN(time) || time < firstBucket || time >= lastBucket + bucketMs) continue

			const point = points[Math.floor((time - firstBucket) / bucketMs)]
			point.awarded += metric.awarded ?? 0
			point.claimed += metric.claimed ?? 0
			point.redeemed += metric.redeemed ?? 0
			point.expired += metric.expired ?? 0
			point.attempts += metric.claimAttempts ?? 0
			point.reminders += metric.reminders ?? 0
			point.api_rejected += metric.apiRejected ?? 0
			point.auto_provision_errors += metric.autoProvisionErrors ?? 0
		}

		return points
	}

	// The API has no activity feed, so recent events come from each voucher's last claim/redeem.
	static toRecentActivity = (partners: Partner[]): ActivityEvent[] =>
		partners
			.flatMap(partner =>
				partner.groups.flatMap(group =>
					group.vouchers.flatMap(voucher =>
						(
							[
								['claimed', voucher.last_claimed_at],
								['redeemed', voucher.last_redeemed_at],
							] as const
						)
							.filter(([, createdAt]) => createdAt !== null)
							.map(([type, createdAt]) => ({
								id: `${voucher.ref}:${type}:${createdAt}`,
								partner_ref: partner.ref,
								voucher_name: voucher.name,
								type,
								created_at: createdAt as string,
							}))
					)
				)
			)
			.sort((a, b) => b.created_at.localeCompare(a.created_at))
			.slice(0, RECENT_LIMIT)
}
