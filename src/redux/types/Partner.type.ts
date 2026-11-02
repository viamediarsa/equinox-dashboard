export type VoucherStatus = 'active' | 'paused' | 'expired'

export type VoucherKind = 'voucher' | 'bundle'

export type ValidityUnit = 'day' | 'week' | 'month' | 'year'

export interface Allocation {
	ref: string
	start_at: string
	end_at: string
	strategy: string
	available: number | null
	stock: number
	awarded: number
	claimed: number
	attempts: number
	redeemed: number
	expired: number
	live: number
}

export interface Voucher {
	ref: string
	name: string
	kind: VoucherKind
	value: number
	market_value: number
	user_cost: number
	partner_cost: number
	validity: number
	validity_unit: ValidityUnit
	claimable_hours: number
	campaign_ref: string
	allocations_used: number
	allocations: Allocation[]
	status: VoucherStatus
	stock: number
	pool: number
	awarded: number
	claimed: number
	attempts: number
	redeemed: number
	expired: number
	live: number
	start_at: string
	end_at: string
	last_claimed_at: string | null
	last_redeemed_at: string | null
	// Rewards for this voucher whose automatic provisioning failed.
	provision_errors: number
}

export interface VoucherGroup {
	id: string
	category: string
	name: string
	excluded_from_conversion: boolean
	vouchers: Voucher[]
}

export interface PartnerProperties {
	reminders: boolean
	commerce: boolean
	services: boolean
}

export type TemplateType =
	| 'AWARDED'
	| 'CLAIMED'
	| 'REMINDER'
	| 'DESCRIPTION'
	| 'PURCHASED'
	| 'WELCOME'
	| 'NOTIFICATION'
	| 'CUSTOM'

export interface PartnerTemplate {
	ref: string
	type: TemplateType
	value: string
}

export interface TemplatePayload {
	type: TemplateType
	value: string
}

export interface Partner {
	ref: string
	name: string
	currency: string
	properties: PartnerProperties
	ussd: string
	terms_url: string
	groups: VoucherGroup[]
	templates: PartnerTemplate[]
}

export interface CreateVoucherPayload {
	group_id: string
	name: string
	kind: VoucherKind
	campaign_ref: string
	market_value: number
	user_cost: number
	partner_cost: number
	validity: number
	validity_unit: ValidityUnit
	claimable_hours: number
}

export interface CreateAllocationPayload {
	start_at: string
	end_at: string
	available: number | null
}

export interface PartnerSettings {
	properties: PartnerProperties
	ussd: string
	terms_url: string
}

export interface CreatePartnerPayload extends PartnerSettings {
	ref: string
	name: string
	currency: string
}

export interface VoucherDates {
	start_at: string
	end_at: string
}

export interface ChangeLogEntry {
	id: string
	partner_ref: string
	message: string
	created_at: string
}

export interface PartnersApiResponseSuccess {
	success: true
	partners: Partner[]
}

export interface PartnersApiResponseFailure {
	success: false
}

export type PartnersApiResponse = PartnersApiResponseSuccess | PartnersApiResponseFailure

export interface PartnerApiResponseSuccess {
	success: true
	partner: Partner
}

export interface PartnerApiResponseFailure {
	success: false
	message?: string
}

export type PartnerApiResponse = PartnerApiResponseSuccess | PartnerApiResponseFailure

export interface DeletePartnerApiResponse {
	success: boolean
}

// One allocation of a voucher in the stock report.
export interface StockReportRow {
	voucher_ref: string
	voucher_name: string
	voucher_group: string
	voucher_value: number
	allocation_status: string
	allocation_start: string | null
	allocation_end: string | null
	stock_allocated: number
	stock_available: number
	awarded: number
	provisioned: number
	redeemed: number
	redeem_percentage: number
	expired: number
	live: number
	last_provisioned_at: string | null
	last_redeemed_at: string | null
}

export interface StockReportApiResponseSuccess {
	success: true
	rows: StockReportRow[]
}

export interface StockReportApiResponseFailure {
	success: false
	message?: string
}

export type StockReportApiResponse = StockReportApiResponseSuccess | StockReportApiResponseFailure

export interface PartnersState {
	partners: Partner[] | null
	changeLog: ChangeLogEntry[]
	isLoading: boolean
	isSaving: boolean
	isDownloadingReport: boolean
	error: string | null
}
