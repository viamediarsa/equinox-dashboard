import type { ApiParams } from './Api.handler'
import type { IntervalId } from '@/redux/types/Dashboard.type'

export const ENDPOINTS = {
	PARTNERS: () => `/partners`,
	PARTNER: (partnerRef: string) => `/partners/${partnerRef}`,
	PARTNER_SETTINGS: (partnerRef: string) => `/partners/${partnerRef}/settings`,
	PARTNER_TEMPLATES: (partnerRef: string) => `/partners/${partnerRef}/templates`,
	PARTNER_TEMPLATE: (partnerRef: string, templateRef: string) =>
		`/partners/${partnerRef}/templates/${templateRef}`,
	PARTNER_VOUCHERS: (partnerRef: string) => `/partners/${partnerRef}/vouchers`,
	VOUCHER_EXPIRE: (partnerRef: string, voucherRef: string) =>
		`/partners/${partnerRef}/vouchers/${voucherRef}/expire`,
	VOUCHER_DATES: (partnerRef: string, voucherRef: string) =>
		`/partners/${partnerRef}/vouchers/${voucherRef}/dates`,
	VOUCHER_STOCK: (partnerRef: string, voucherRef: string) =>
		`/partners/${partnerRef}/vouchers/${voucherRef}/stock`,
	VOUCHER_ALLOCATIONS: (partnerRef: string, voucherRef: string) =>
		`/partners/${partnerRef}/vouchers/${voucherRef}/allocations`,
	STOCK_REPORT: (partnerRef: string) => `/partners/${partnerRef}/stock-report`,
	CAMPAIGNS: (partnerRef: string) => `/partners/${partnerRef}/campaigns`,
	CAMPAIGN: (partnerRef: string, campaignRef: string) =>
		`/partners/${partnerRef}/campaigns/${campaignRef}`,
	CUSTOMER_REWARDS: (msisdn: string) => `/users/${msisdn}/rewards`,
	CUSTOMER_RESEND_SMS: (msisdn: string, rewardRef: string) =>
		`/users/${msisdn}/rewards/${rewardRef}/resend-claimed-sms`,
	ACTIVITY: () => `/dashboard/activity`,
} as const

// Routes of this app's own server (`server/routes.js`), which checks the Draco session and
// forwards to the Equinox private and partner APIs with server-side credentials.
export const EQUINOX_ENDPOINTS = {
	SESSION: () => `/auth/me`,
	PARTNERS: () => `/partners`,
	PARTNER: (partnerRef: string) => `/partners/${partnerRef}`,
	NEW_TYPE: (partnerRef: string, typeGroupRef: string) =>
		`/partners/${partnerRef}/type-groups/${typeGroupRef}/new-type`,
	TYPES: (partnerRef: string) => `/partners/${partnerRef}/types`,
	TYPE: (partnerRef: string, typeRef: string) => `/partners/${partnerRef}/types/${typeRef}`,
	ALLOCATIONS: (partnerRef: string) => `/partners/${partnerRef}/allocations`,
	TEMPLATES: (partnerRef: string) => `/partners/${partnerRef}/templates`,
	TEMPLATE: (partnerRef: string, templateRef: string) =>
		`/partners/${partnerRef}/templates/${templateRef}`,
	CAMPAIGNS: (partnerRef: string) => `/partners/${partnerRef}/campaigns`,
	CAMPAIGN: (partnerRef: string, campaignRef: string) =>
		`/partners/${partnerRef}/campaigns/${campaignRef}`,
	REWARDS_METRICS: (partnerRef: string) => `/partners/${partnerRef}/metrics/rewards`,
	ALLOCATION_STOCK_REPORT: (partnerRef: string) =>
		`/partners/${partnerRef}/reports/allocation-stock`,
	PROVISION_ERRORS: (partnerRef: string) => `/partners/${partnerRef}/provision-errors`,
	USER_PARTNER_REWARDS: (partnerRef: string, msisdn: string) =>
		`/partners/${partnerRef}/users/${msisdn}/rewards`,
	USER_REWARDS: (msisdn: string) => `/users/${msisdn}/rewards`,
	USER_RESEND_SMS: (msisdn: string, rewardRef: string) =>
		`/users/${msisdn}/rewards/${rewardRef}/resend-claimed-sms`,
} as const

// Where the server's draco-auth middleware starts login and logout.
export const DRACO_LOGIN_URL = (redirectUrl: string) =>
	`/draco-login?redirect_url=${encodeURIComponent(redirectUrl)}`
export const LOGOUT_URL = '/logout'

export const SUPPORT_CHANNEL = 'SUPPORT PORTAL'

// Single-partner (tenant) deployments set this so admins only ever see their own partner.
export const TENANT_PARTNER_REF: string = import.meta.env.VITE_FILTER_PARTNER ?? ''

export const INTERVAL_MINUTES: Record<IntervalId, number> = {
	'1m': 1,
	'5m': 5,
	'15m': 15,
	'30m': 30,
	'1h': 60,
}

export const ACTIVITY_BUCKETS = 24

export const buildActivityParams = (interval: IntervalId): ApiParams => ({
	interval,
	buckets: ACTIVITY_BUCKETS,
})
