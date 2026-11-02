import { addDays, subDays, subHours, subMinutes } from 'date-fns'
import type {
	Partner,
	PartnerProperties,
	PartnerTemplate,
	Voucher,
	VoucherGroup,
} from '@/redux/types/Partner.type'
import type { ActivityEvent } from '@/redux/types/Dashboard.type'
import type { Campaign } from '@/redux/types/Campaign.type'

const now = new Date()

const DEFAULT_PROPERTIES: PartnerProperties = {
	reminders: true,
	commerce: false,
	services: false,
}

type DerivedVoucherFields =
	| 'kind'
	| 'market_value'
	| 'user_cost'
	| 'partner_cost'
	| 'validity'
	| 'validity_unit'
	| 'claimable_hours'
	| 'campaign_ref'
	| 'allocations_used'
	| 'allocations'
	| 'start_at'
	| 'end_at'
	| 'last_claimed_at'
	| 'last_redeemed_at'
	| 'provision_errors'

type VoucherSeed = Omit<Voucher, DerivedVoucherFields> & {
	kind?: Voucher['kind']
	provision_errors?: number
	ends_in_days?: number
	last_claimed: Date | null
	last_redeemed: Date | null
}

const voucher = ({
	kind = 'voucher',
	ends_in_days = 120,
	provision_errors = 0,
	last_claimed,
	last_redeemed,
	...seed
}: VoucherSeed): Voucher => {
	const start_at = subDays(now, 60).toISOString()
	const end_at = addDays(now, ends_in_days).toISOString()

	return {
		...seed,
		kind,
		market_value: seed.value,
		user_cost: 0,
		partner_cost: seed.value,
		validity: kind === 'bundle' ? 7 : 30,
		validity_unit: 'day',
		claimable_hours: 24,
		campaign_ref: '',
		allocations_used: 1,
		allocations: [
			{
				ref: `${seed.ref}-alloc-1`,
				start_at,
				end_at,
				strategy: 'FIFO',
				available: seed.pool,
				stock: seed.stock,
				awarded: seed.awarded,
				claimed: seed.claimed,
				attempts: seed.attempts,
				redeemed: seed.redeemed,
				expired: seed.expired,
				live: seed.live,
			},
		],
		start_at,
		end_at,
		last_claimed_at: last_claimed?.toISOString() ?? null,
		last_redeemed_at: last_redeemed?.toISOString() ?? null,
		provision_errors,
	}
}

const group = (
	id: string,
	category: string,
	name: string,
	vouchers: Voucher[],
	excluded_from_conversion = false
): VoucherGroup => ({ id, category, name, excluded_from_conversion, vouchers })

const partner = (
	ref: string,
	name: string,
	ussd: string,
	groups: VoucherGroup[],
	properties: Partial<PartnerProperties> = {}
): Partner => ({
	ref,
	name,
	currency: 'ZAR',
	properties: { ...DEFAULT_PROPERTIES, ...properties },
	ussd,
	terms_url: `https://${ref}.co.za/terms`,
	groups: groups.map(item => ({
		...item,
		vouchers: item.vouchers.map(entry => ({ ...entry, campaign_ref: `${ref}-default` })),
	})),
	templates: SAMPLE_TEMPLATES[ref] ?? [],
})

const SAMPLE_TEMPLATES: Record<string, PartnerTemplate[]> = {
	checkers: [
		{
			ref: 'checkers-welcome',
			type: 'WELCOME',
			value: 'Welcome to Checkers Rewards! Dial {{USSD}} to see your rewards.',
		},
	],
	woolworths: [
		{
			ref: 'woolworths-claimed',
			type: 'CLAIMED',
			value: 'Your {{TYPE}} Woolies voucher is {{VOUCHER}}. Show it at any till before {{EXPIRES}}.',
		},
		{
			ref: 'woolworths-notification',
			type: 'NOTIFICATION',
			value: 'New Woolworths rewards are waiting for you. Dial {{USSD}}.',
		},
	],
}

export const SAMPLE_PARTNERS: Partner[] = [
	partner('checkers', 'Checkers', '*120*3725#', [
		group('checkers-groceries', 'Groceries', 'Grocery vouchers', [
			voucher({
				ref: 'ch-r200',
				name: 'Checkers R200',
				value: 200,
				status: 'active',
				stock: 0,
				pool: 25000,
				awarded: 25000,
				claimed: 21000,
				attempts: 21385,
				redeemed: 16380,
				expired: 1470,
				live: 3150,
				provision_errors: 3,
				last_claimed: subHours(now, 1),
				last_redeemed: subHours(now, 3),
			}),
			voucher({
				ref: 'ch-r50',
				name: 'Checkers R50',
				value: 50,
				status: 'active',
				stock: 3600,
				pool: 60000,
				awarded: 56300,
				claimed: 48981,
				attempts: 49727,
				redeemed: 39675,
				expired: 2939,
				live: 6367,
				last_claimed: subMinutes(now, 6),
				last_redeemed: subHours(now, 2),
			}),
		]),
	]),
	partner(
		'takealot',
		'Takealot',
		'*120*8255#',
		[
			group('takealot-online', 'Online', 'Shopping credit', [
				voucher({
					ref: 'tk-r50',
					name: 'Takealot R50',
					value: 50,
					status: 'active',
					stock: 50000,
					pool: 100000,
					awarded: 50000,
					claimed: 44000,
					attempts: 44400,
					redeemed: 31000,
					expired: 2600,
					live: 10400,
					last_claimed: subMinutes(now, 3),
					last_redeemed: subMinutes(now, 20),
				}),
				voucher({
					ref: 'tk-r250',
					name: 'Takealot R250',
					value: 250,
					status: 'active',
					stock: 28800,
					pool: 50000,
					awarded: 21200,
					claimed: 18188,
					attempts: 18350,
					redeemed: 12000,
					expired: 900,
					live: 5288,
					last_claimed: subMinutes(now, 6),
					last_redeemed: subHours(now, 1),
				}),
				voucher({
					ref: 'tk-r500',
					name: 'Takealot R500',
					value: 500,
					status: 'active',
					stock: 20000,
					pool: 30000,
					awarded: 10000,
					claimed: 8500,
					attempts: 8580,
					redeemed: 4828,
					expired: 3000,
					live: -28,
					last_claimed: subMinutes(now, 18),
					last_redeemed: subHours(now, 4),
				}),
			]),
		],
		{ commerce: true }
	),
	partner('dischem', 'Dis-Chem', '*120*3472#', [
		group('dischem-health', 'Health', 'Pharmacy vouchers', [
			voucher({
				ref: 'dc-r100',
				name: 'Dis-Chem R100',
				value: 100,
				status: 'active',
				stock: 7900,
				pool: 20000,
				awarded: 12100,
				claimed: 10800,
				attempts: 10940,
				redeemed: 8200,
				expired: 700,
				live: 1900,
				ends_in_days: 9,
				last_claimed: subMinutes(now, 12),
				last_redeemed: subHours(now, 1),
			}),
			voucher({
				ref: 'dc-r50',
				name: 'Dis-Chem R50',
				value: 50,
				status: 'active',
				stock: 10940,
				pool: 16940,
				awarded: 6000,
				claimed: 5387,
				attempts: 5460,
				redeemed: 4118,
				expired: 320,
				live: 949,
				last_claimed: subMinutes(now, 30),
				last_redeemed: subHours(now, 2),
			}),
		]),
	]),
	partner('kfc', 'KFC', '*120*532#', [
		group('kfc-meals', 'Food', 'Meals', [
			voucher({
				ref: 'kfc-streetwise-2',
				name: 'KFC Streetwise 2',
				value: 50,
				status: 'active',
				stock: 7200,
				pool: 40000,
				awarded: 32800,
				claimed: 26240,
				attempts: 26750,
				redeemed: 11021,
				expired: 12070,
				live: 3149,
				last_claimed: subHours(now, 72),
				last_redeemed: subHours(now, 80),
			}),
		]),
	]),
	partner('picknpay', 'Pick n Pay', '*120*7262#', [
		group('picknpay-groceries', 'Groceries', 'Grocery vouchers', [
			voucher({
				ref: 'pnp-r100',
				name: 'Pick n Pay R100',
				value: 100,
				status: 'active',
				stock: 41600,
				pool: 79600,
				awarded: 38000,
				claimed: 31540,
				attempts: 33840,
				redeemed: 22078,
				expired: 2500,
				live: 6962,
				last_claimed: subMinutes(now, 6),
				last_redeemed: subMinutes(now, 40),
			}),
		]),
		group('picknpay-bundles', 'Mobile', 'Data bundles', [
			voucher({
				ref: 'pnp-1gb',
				name: 'Pick n Pay 1GB data',
				kind: 'bundle',
				value: 49,
				status: 'active',
				stock: 18200,
				pool: 30000,
				awarded: 11800,
				claimed: 11560,
				attempts: 11640,
				redeemed: 11320,
				expired: 90,
				live: 150,
				last_claimed: subMinutes(now, 9),
				last_redeemed: subMinutes(now, 10),
			}),
		]),
	]),
	partner('netflorist', 'NetFlorist', '*120*6383#', [
		group('netflorist-gifts', 'Gifting', 'Flowers', [
			voucher({
				ref: 'nf-bouquet',
				name: 'NetFlorist Bouquet',
				value: 300,
				status: 'active',
				stock: 4440,
				pool: 6000,
				awarded: 1560,
				claimed: 1404,
				attempts: 1418,
				redeemed: 983,
				expired: 90,
				live: 331,
				last_claimed: subHours(now, 1),
				last_redeemed: subHours(now, 5),
			}),
		]),
	]),
	partner(
		'woolworths',
		'Woolworths',
		'*120*9665#',
		[
			group('woolworths-treats', 'Food', 'Treats', [
				voucher({
					ref: 'ww-r150',
					name: 'Woolworths R150',
					value: 150,
					status: 'active',
					stock: 35000,
					pool: 50000,
					awarded: 15000,
					claimed: 13800,
					attempts: 13883,
					redeemed: 10212,
					expired: 828,
					live: 2760,
					last_claimed: subMinutes(now, 6),
					last_redeemed: subHours(now, 2),
				}),
				voucher({
					ref: 'ww-coffee',
					name: 'Woolies Café coffee',
					value: 35,
					status: 'active',
					stock: 132000,
					pool: 200000,
					awarded: 68000,
					claimed: 63240,
					attempts: 63494,
					redeemed: 51857,
					expired: 3162,
					live: 8221,
					last_claimed: subMinutes(now, 1),
					last_redeemed: subHours(now, 2),
				}),
			]),
			group(
				'woolworths-gift-cards',
				'Fashion',
				'Gift cards',
				[
					voucher({
						ref: 'ww-gift',
						name: 'Woolworths Gift Card',
						value: 250,
						status: 'active',
						stock: 1160,
						pool: 2000,
						awarded: 840,
						claimed: 798,
						attempts: 801,
						redeemed: 479,
						expired: 16,
						live: 303,
						last_claimed: subMinutes(now, 45),
						last_redeemed: subHours(now, 6),
					}),
				],
				true
			),
		],
		{ commerce: true, services: true }
	),
	partner('mrprice', 'Mr Price', '*120*6774#', [
		group('mrprice-fashion', 'Fashion', 'Clothing vouchers', [
			voucher({
				ref: 'mrp-r100',
				name: 'Mr Price R100',
				value: 100,
				status: 'paused',
				stock: 2400,
				pool: 20000,
				awarded: 17600,
				claimed: 14960,
				attempts: 15265,
				redeemed: 11370,
				expired: 1200,
				live: 2390,
				last_claimed: subDays(now, 40),
				last_redeemed: subDays(now, 38),
			}),
		]),
	]),
	partner('clicks', 'Clicks', '', []),
	partner('ubereats', 'Uber Eats', '', []),
]

const campaign = (
	partnerRef: string,
	slug: string,
	name: string,
	conversion: number,
	is_default = false,
	grand_prize = ''
): Campaign => ({
	ref: `${partnerRef}-${slug}`,
	name,
	start_at: subDays(now, 60).toISOString(),
	end_at: addDays(now, 120).toISOString(),
	conversion,
	is_default,
	properties: { grand_prize, terms_url: `https://${partnerRef}.co.za/terms` },
})

export const SAMPLE_CAMPAIGNS: Record<string, Campaign[]> = Object.fromEntries(
	SAMPLE_PARTNERS.map(item => [
		item.ref,
		[
			campaign(item.ref, 'default', `${item.name} Rewards`, 1, true),
			campaign(
				item.ref,
				'winter',
				'Winter Rewards',
				1.5,
				false,
				`R10,000 ${item.name} gift card`
			),
		],
	])
)

const RECENT_MINUTES_AGO = [1, 3, 6, 6, 6, 6, 12, 18]
const RECENT_VOUCHERS: [string, string][] = [
	['woolworths', 'Woolies Café coffee'],
	['takealot', 'Takealot R50'],
	['picknpay', 'Pick n Pay R100'],
	['takealot', 'Takealot R250'],
	['checkers', 'Checkers R50'],
	['woolworths', 'Woolworths R150'],
	['dischem', 'Dis-Chem R100'],
	['takealot', 'Takealot R500'],
]

export const SAMPLE_RECENT_ACTIVITY: ActivityEvent[] = RECENT_VOUCHERS.map(
	([partner_ref, voucher_name], index) => ({
		id: `sample-${index}`,
		partner_ref,
		voucher_name,
		type: 'claimed',
		created_at: subMinutes(now, RECENT_MINUTES_AGO[index]).toISOString(),
	})
)
