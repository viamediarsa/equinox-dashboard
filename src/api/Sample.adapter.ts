import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { differenceInHours } from 'date-fns'
import { SAMPLE_CAMPAIGNS, SAMPLE_PARTNERS, SAMPLE_RECENT_ACTIVITY } from './Sample.data'
import { ACTIVITY_BUCKETS, INTERVAL_MINUTES } from './Endpoints'
import { Health } from '@/utils/Health'
import type {
	CreateAllocationPayload,
	CreatePartnerPayload,
	CreateVoucherPayload,
	Partner,
	PartnerSettings,
	StockReportRow,
	TemplatePayload,
	Voucher,
	VoucherDates,
} from '@/redux/types/Partner.type'
import type { ActivityEvent, ActivityPoint, IntervalId } from '@/redux/types/Dashboard.type'
import type { Campaign, CampaignPayload } from '@/redux/types/Campaign.type'
import type { CustomerReward, CustomerRewardStatus } from '@/redux/types/Customer.type'

// In-memory stand-in for the Equinox API, used while no API base URL is configured.

type SampleBody = Record<string, unknown> | undefined
type SampleParams = Record<string, string | number | undefined>
type SampleHandler = (match: RegExpMatchArray, body: SampleBody, params: SampleParams) => unknown

const RESPONSE_DELAY_MS = 300
const RECENT_LIMIT = 8
const BASE_AWARDED_PER_BUCKET = 130

const db = {
	partners: structuredClone(SAMPLE_PARTNERS) as Partner[],
	campaigns: structuredClone(SAMPLE_CAMPAIGNS) as Record<string, Campaign[]>,
	customerRewards: {} as Record<string, CustomerReward[]>,
	recent: [...SAMPLE_RECENT_ACTIVITY],
}

const slugify = (value: string) =>
	value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '')

const REWARD_STATUSES: CustomerRewardStatus[] = [
	'PROVISIONED',
	'CLAIMED',
	'REDEEMED',
	'EXPIRED',
	'AWARDED',
]

const toCustomerReward = (
	partner: Partner,
	voucher: Voucher,
	status: CustomerRewardStatus,
	awardedAt: Date,
	key: string
): CustomerReward => {
	const group = partner.groups.find(item => item.vouchers.includes(voucher))
	const claimedAt = status === 'AWARDED' ? null : new Date(awardedAt.getTime() + 3_600_000)
	const redeemedAt =
		status === 'REDEEMED' && claimedAt ? new Date(claimedAt.getTime() + 86_400_000) : null

	return {
		ref: key,
		partner_ref: partner.ref,
		voucher_ref: voucher.ref,
		status,
		awarded_at: awardedAt.toISOString(),
		claimed_at: claimedAt?.toISOString() ?? null,
		redeemed_at: redeemedAt?.toISOString() ?? null,
		properties: {
			description: voucher.name,
			validity: `${voucher.validity} ${voucher.validity_unit}${voucher.validity === 1 ? '' : 's'}`,
			discount: '0%',
			discounted_price: voucher.user_cost.toFixed(2),
			price: voucher.market_value.toFixed(2),
			value: voucher.value.toFixed(2),
			type: voucher.kind === 'bundle' ? 'BUNDLE' : 'VOUCHER',
			category: group?.category ?? '',
			group: group?.name ?? '',
		},
	}
}

// Every MSISDN gets a stable, made-up reward history so lookups behave like the real API.
const getCustomerRewards = (msisdn: string, partnerRef: string): CustomerReward[] => {
	const key = `${msisdn}:${partnerRef}`
	if (db.customerRewards[key]) return db.customerRewards[key]

	const partner = findPartner(partnerRef)
	const vouchers = partner ? Health.getVouchers(partner) : []
	const count = vouchers.length === 0 ? 0 : Math.floor(seeded(key) * 6)

	db.customerRewards[key] = Array.from({ length: count }, (_, index) => {
		const voucher = vouchers[Math.floor(seeded(`${key}:${index}:v`) * vouchers.length)]
		const status =
			REWARD_STATUSES[Math.floor(seeded(`${key}:${index}:s`) * REWARD_STATUSES.length)]
		const awardedAt = new Date(Date.now() - (index + 1) * 3 * 86_400_000)

		return toCustomerReward(partner!, voucher, status, awardedAt, `${key}:${index}`)
	})

	return db.customerRewards[key]
}

const seeded = (key: string): number => {
	let hash = 2166136261

	for (let index = 0; index < key.length; index++) {
		hash ^= key.charCodeAt(index)
		hash = Math.imul(hash, 16777619)
	}

	return ((hash >>> 0) % 10000) / 10000
}

const findPartner = (partnerRef: string) => db.partners.find(item => item.ref === partnerRef)

const findVoucher = (partner: Partner | undefined, voucherRef: string): Voucher | undefined =>
	partner ? Health.getVouchers(partner).find(item => item.ref === voucherRef) : undefined

const isLive = (partner: Partner, now: Date) => {
	const { lastClaimedAt } = Health.getPartnerMetrics(partner)

	return (
		!Health.isPartnerInactive(partner, now) &&
		lastClaimedAt !== null &&
		differenceInHours(now, new Date(lastClaimedAt)) < 24
	)
}

const simulateClaims = () => {
	const now = new Date()
	const candidates = db.partners
		.filter(partner => isLive(partner, now))
		.flatMap(partner =>
			Health.getVouchers(partner)
				.filter(item => item.status === 'active' && item.stock > 0)
				.map(item => ({ partner, voucher: item }))
		)

	const claimCount = 1 + Math.floor(Math.random() * 3)

	for (let index = 0; index < claimCount && candidates.length > 0; index++) {
		const { partner, voucher } = candidates[Math.floor(Math.random() * candidates.length)]
		const amount = Math.min(voucher.stock, 2 + Math.floor(Math.random() * 12))
		const redeemed = Math.floor(amount * 0.6)

		voucher.stock -= amount
		voucher.awarded += amount
		voucher.claimed += amount
		voucher.attempts += amount + (Math.random() > 0.8 ? 1 : 0)
		voucher.redeemed += redeemed
		voucher.live += amount - redeemed
		voucher.last_claimed_at = now.toISOString()

		db.recent = [
			{
				id: crypto.randomUUID(),
				partner_ref: partner.ref,
				voucher_name: voucher.name,
				type: 'claimed',
				created_at: now.toISOString(),
			},
			...db.recent,
		].slice(0, RECENT_LIMIT) as ActivityEvent[]
	}
}

const buildActivity = (interval: IntervalId): Record<string, ActivityPoint[]> => {
	const now = new Date()
	const bucketMs = INTERVAL_MINUTES[interval] * 60_000
	const lastBucket = Math.floor(now.getTime() / bucketMs) * bucketMs
	const scale = Math.pow(INTERVAL_MINUTES[interval] / 5, 0.85)

	const livePartners = db.partners.filter(partner => isLive(partner, now))
	const totalAwarded = livePartners.reduce(
		(total, partner) => total + Health.getPartnerMetrics(partner).awarded,
		0
	)

	return Object.fromEntries(
		db.partners.map(partner => {
			const metrics = Health.getPartnerMetrics(partner)
			const weight = livePartners.includes(partner) ? metrics.awarded / totalAwarded : 0
			const successBase = (metrics.successRate ?? 100) / 100

			const points = Array.from({ length: ACTIVITY_BUCKETS }, (_, index) => {
				const timestamp = lastBucket - (ACTIVITY_BUCKETS - 1 - index) * bucketMs
				const key = `${partner.ref}:${interval}:${timestamp}`
				const trend =
					0.75 +
					0.3 * (index / ACTIVITY_BUCKETS) +
					0.08 * Math.sin(timestamp / (bucketMs * 3))

				const awarded = Math.round(
					weight * BASE_AWARDED_PER_BUCKET * scale * trend * (0.85 + 0.3 * seeded(key))
				)
				const claimed = Math.round(awarded * 0.87 * (0.95 + 0.1 * seeded(`${key}:c`)))
				const success = successBase - (seeded(`${key}:s`) > 0.88 ? 0.05 : 0)

				return {
					timestamp: new Date(timestamp).toISOString(),
					awarded,
					claimed,
					redeemed: Math.round(awarded * 0.6 * (0.9 + 0.2 * seeded(`${key}:r`))),
					expired: Math.round(awarded * 0.05 * seeded(`${key}:e`)),
					attempts: Math.round(claimed / success),
					reminders: partner.properties.reminders
						? Math.round(awarded * 0.3 * seeded(`${key}:m`))
						: 0,
					api_rejected: seeded(`${key}:a`) > 0.8 ? Math.ceil(awarded * 0.02) : 0,
					auto_provision_errors: seeded(`${key}:p`) > 0.9 ? Math.ceil(claimed * 0.01) : 0,
				}
			})

			return [partner.ref, points]
		})
	)
}

const notFound = { success: false, message: 'Not found' }

const routes: { method: string; pattern: RegExp; handler: SampleHandler }[] = [
	{
		method: 'get',
		pattern: /^\/partners$/,
		handler: () => ({ success: true, partners: db.partners }),
	},
	{
		method: 'post',
		pattern: /^\/partners$/,
		handler: (_, body) => {
			const payload = body as unknown as CreatePartnerPayload

			if (findPartner(payload.ref)) {
				return { success: false, message: 'A partner with that ref already exists.' }
			}

			const partner: Partner = { ...payload, groups: [], templates: [] }
			db.partners.push(partner)
			db.campaigns[partner.ref] = [
				{
					ref: `${partner.ref}-default`,
					name: `${partner.name} Rewards`,
					start_at: null,
					end_at: null,
					conversion: 1,
					is_default: true,
					properties: { grand_prize: '', terms_url: partner.terms_url },
				},
			]
			return { success: true, partner }
		},
	},
	{
		method: 'get',
		pattern: /^\/partners\/([^/]+)$/,
		handler: ([, partnerRef]) => {
			const partner = findPartner(partnerRef)
			return partner ? { success: true, partner } : notFound
		},
	},
	{
		method: 'get',
		pattern: /^\/partners\/([^/]+)\/stock-report$/,
		handler: ([, partnerRef]) => {
			const partner = findPartner(partnerRef)
			if (!partner) return notFound

			const rows: StockReportRow[] = partner.groups.flatMap(group =>
				group.vouchers
					.filter(voucher => voucher.status === 'active')
					.flatMap(voucher =>
						voucher.allocations.map(allocation => ({
							voucher_ref: voucher.ref,
							voucher_name: voucher.name,
							voucher_group: group.name,
							voucher_value: voucher.value,
							allocation_status: 'ACTIVE',
							allocation_start: allocation.start_at,
							allocation_end: allocation.end_at,
							stock_allocated: allocation.available ?? 0,
							stock_available: allocation.stock,
							awarded: allocation.awarded,
							provisioned: allocation.claimed,
							redeemed: allocation.redeemed,
							redeem_percentage:
								allocation.awarded > 0
									? (allocation.redeemed / allocation.awarded) * 100
									: 0,
							expired: allocation.expired,
							live: allocation.live,
							last_provisioned_at: voucher.last_claimed_at,
							last_redeemed_at: voucher.last_redeemed_at,
						}))
					)
			)
			return { success: true, rows }
		},
	},
	{
		method: 'delete',
		pattern: /^\/partners\/([^/]+)$/,
		handler: ([, partnerRef]) => {
			db.partners = db.partners.filter(item => item.ref !== partnerRef)
			return { success: true }
		},
	},
	{
		method: 'put',
		pattern: /^\/partners\/([^/]+)\/settings$/,
		handler: ([, partnerRef], body) => {
			const partner = findPartner(partnerRef)
			if (!partner) return notFound

			Object.assign(partner, body as unknown as PartnerSettings)
			return { success: true, partner }
		},
	},
	{
		method: 'post',
		pattern: /^\/partners\/([^/]+)\/templates$/,
		handler: ([, partnerRef], body) => {
			const partner = findPartner(partnerRef)
			if (!partner) return notFound

			const payload = body as unknown as TemplatePayload
			partner.templates = [
				...partner.templates,
				{ ...payload, ref: `${partnerRef}-${slugify(payload.type)}-${Date.now()}` },
			]
			return { success: true, partner }
		},
	},
	{
		method: 'put',
		pattern: /^\/partners\/([^/]+)\/templates\/([^/]+)$/,
		handler: ([, partnerRef, templateRef], body) => {
			const partner = findPartner(partnerRef)
			if (!partner) return notFound

			partner.templates = partner.templates.map(item =>
				item.ref === templateRef
					? { ...item, ...(body as unknown as TemplatePayload) }
					: item
			)
			return { success: true, partner }
		},
	},
	{
		method: 'delete',
		pattern: /^\/partners\/([^/]+)\/templates\/([^/]+)$/,
		handler: ([, partnerRef, templateRef]) => {
			const partner = findPartner(partnerRef)
			if (!partner) return notFound

			partner.templates = partner.templates.filter(item => item.ref !== templateRef)
			return { success: true, partner }
		},
	},
	{
		method: 'post',
		pattern: /^\/partners\/([^/]+)\/vouchers$/,
		handler: ([, partnerRef], body) => {
			const partner = findPartner(partnerRef)
			const payload = body as unknown as CreateVoucherPayload
			const group = partner?.groups.find(item => item.id === payload.group_id)
			if (!partner || !group) return notFound

			const now = new Date()
			const ref = `${partnerRef}-${slugify(payload.name)}`

			if (Health.getVouchers(partner).some(item => item.ref === ref)) {
				return { success: false, message: 'A voucher with that name already exists.' }
			}

			group.vouchers.push({
				name: payload.name,
				kind: payload.kind,
				campaign_ref: payload.campaign_ref,
				market_value: payload.market_value,
				user_cost: payload.user_cost,
				partner_cost: payload.partner_cost,
				validity: payload.validity,
				validity_unit: payload.validity_unit,
				claimable_hours: payload.claimable_hours,
				ref,
				value: payload.market_value,
				allocations_used: 0,
				allocations: [],
				status: 'active',
				stock: 0,
				pool: 0,
				awarded: 0,
				claimed: 0,
				attempts: 0,
				redeemed: 0,
				expired: 0,
				live: 0,
				start_at: now.toISOString(),
				end_at: new Date(now.getTime() + 90 * 86_400_000).toISOString(),
				last_claimed_at: null,
				last_redeemed_at: null,
				provision_errors: 0,
			})
			return { success: true, partner }
		},
	},
	{
		method: 'post',
		pattern: /^\/partners\/([^/]+)\/vouchers\/([^/]+)\/allocations$/,
		handler: ([, partnerRef, voucherRef], body) => {
			const partner = findPartner(partnerRef)
			const voucher = findVoucher(partner, voucherRef)
			if (!partner || !voucher) return notFound

			const payload = body as unknown as CreateAllocationPayload
			const stock = payload.available ?? 0

			voucher.allocations.push({
				...payload,
				ref: `${voucherRef}-alloc-${voucher.allocations.length + 1}`,
				strategy: 'FIFO',
				stock,
				awarded: 0,
				claimed: 0,
				attempts: 0,
				redeemed: 0,
				expired: 0,
				live: 0,
			})
			voucher.allocations_used = voucher.allocations.length
			voucher.stock += stock
			voucher.pool += stock
			return { success: true, partner }
		},
	},
	{
		method: 'get',
		pattern: /^\/partners\/([^/]+)\/campaigns$/,
		handler: ([, partnerRef]) => ({ success: true, campaigns: db.campaigns[partnerRef] ?? [] }),
	},
	{
		method: 'post',
		pattern: /^\/partners\/([^/]+)\/campaigns$/,
		handler: ([, partnerRef], body) => {
			const payload = body as unknown as CampaignPayload
			const campaigns = db.campaigns[partnerRef] ?? []

			db.campaigns[partnerRef] = [
				...campaigns,
				{
					...payload,
					ref: `${partnerRef}-${slugify(payload.name)}-${Date.now()}`,
					conversion: 1,
					is_default: campaigns.length === 0,
				},
			]
			return { success: true, campaigns: db.campaigns[partnerRef] }
		},
	},
	{
		method: 'put',
		pattern: /^\/partners\/([^/]+)\/campaigns\/([^/]+)$/,
		handler: ([, partnerRef, campaignRef], body) => {
			db.campaigns[partnerRef] = (db.campaigns[partnerRef] ?? []).map(item =>
				item.ref === campaignRef
					? { ...item, ...(body as unknown as CampaignPayload) }
					: item
			)
			return { success: true, campaigns: db.campaigns[partnerRef] }
		},
	},
	{
		method: 'delete',
		pattern: /^\/partners\/([^/]+)\/campaigns\/([^/]+)$/,
		handler: ([, partnerRef, campaignRef]) => {
			db.campaigns[partnerRef] = (db.campaigns[partnerRef] ?? []).filter(
				item => item.ref !== campaignRef
			)
			return { success: true, campaigns: db.campaigns[partnerRef] }
		},
	},
	{
		method: 'get',
		pattern: /^\/users\/([^/]+)\/rewards$/,
		handler: ([, msisdn], _, params) => ({
			success: true,
			rewards: getCustomerRewards(msisdn, String(params.partner ?? '')),
		}),
	},
	{
		method: 'post',
		pattern: /^\/users\/([^/]+)\/rewards$/,
		handler: ([, msisdn], body) => {
			const { type, partner: partnerRef } = body as { type: string; partner: string }
			const partner = findPartner(partnerRef)
			const voucher = findVoucher(partner, type)
			if (!partner || !voucher) return notFound

			if (voucher.status !== 'active' || voucher.stock <= 0) {
				return { success: false, message: 'This reward has no stock available.' }
			}

			const rewards = getCustomerRewards(msisdn, partnerRef)
			voucher.stock -= 1
			voucher.awarded += 1
			rewards.unshift(
				toCustomerReward(partner, voucher, 'AWARDED', new Date(), `${msisdn}:${Date.now()}`)
			)
			return { success: true }
		},
	},
	{
		method: 'post',
		pattern: /^\/users\/([^/]+)\/rewards\/([^/]+)\/resend-claimed-sms$/,
		handler: () => ({ success: true }),
	},
	{
		method: 'post',
		pattern: /^\/partners\/([^/]+)\/vouchers\/([^/]+)\/expire$/,
		handler: ([, partnerRef, voucherRef]) => {
			const partner = findPartner(partnerRef)
			const voucher = findVoucher(partner, voucherRef)
			if (!partner || !voucher) return notFound

			voucher.status = 'expired'
			voucher.end_at = new Date().toISOString()
			return { success: true, partner }
		},
	},
	{
		method: 'put',
		pattern: /^\/partners\/([^/]+)\/vouchers\/([^/]+)\/dates$/,
		handler: ([, partnerRef, voucherRef], body) => {
			const partner = findPartner(partnerRef)
			const voucher = findVoucher(partner, voucherRef)
			if (!partner || !voucher) return notFound

			Object.assign(voucher, body as unknown as VoucherDates)
			return { success: true, partner }
		},
	},
	{
		method: 'post',
		pattern: /^\/partners\/([^/]+)\/vouchers\/([^/]+)\/stock$/,
		handler: ([, partnerRef, voucherRef], body) => {
			const partner = findPartner(partnerRef)
			const voucher = findVoucher(partner, voucherRef)
			if (!partner || !voucher) return notFound

			const amount = Number((body as { amount: number }).amount)
			voucher.stock += amount
			voucher.pool += amount
			return { success: true, partner }
		},
	},
	{
		method: 'get',
		pattern: /^\/dashboard\/activity$/,
		handler: (_, __, params) => {
			simulateClaims()

			return {
				success: true,
				activity: buildActivity((params.interval as IntervalId) ?? '5m'),
				recent: db.recent,
			}
		},
	},
]

export const sampleAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
	await new Promise(resolve => setTimeout(resolve, RESPONSE_DELAY_MS))

	const method = (config.method ?? 'get').toLowerCase()
	const url = config.url ?? ''
	const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data

	for (const route of routes) {
		const match = url.match(route.pattern)

		if (route.method === method && match) {
			const data = structuredClone(route.handler(match, body, config.params ?? {}))
			return { data, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse
		}
	}

	return { data: notFound, status: 404, statusText: 'Not Found', headers: {}, config }
}
