// Raw response shapes of the Equinox private and partner APIs, relayed unchanged by this app's
// server (`server/routes.js`). Mapped to dashboard types in Equinox.mapper.ts.

export interface EquinoxSessionUser {
	name: string
	surname: string
	email: string
	image_path: string | null
	permissions: string[]
}

// GET /auth/me
export interface EquinoxSessionResponse {
	user: EquinoxSessionUser
	tenant_partner: string | null
}

export interface EquinoxProperty {
	name: string
	label?: string
	type?: string
	value: string
	required?: boolean
}

export interface EquinoxRenderedTypeProperties {
	description?: string
	validity?: string
	discount?: string
	discountedPrice?: string
	price?: string
	value?: string
	valueExtra?: string
	type?: string
	category?: string
	group?: string
}

export interface EquinoxStats {
	awarded: number
	claimed: number
	claimedAttempts: number
	redeemed: number
	expired: number
	available: number
	stock: number
	rewardsLive: number
	conversion: number
	successRate: number
	lastClaimedAt?: string
	lastRedeemedAt?: string
}

export interface EquinoxRewardType extends EquinoxStats {
	ref: string
	description: string
	startAt?: string
	endAt?: string
	status: string
	// The partners service returns this as a JSON string, the rewards service as an object.
	properties?: string | EquinoxRenderedTypeProperties
}

export interface EquinoxTypeGroup {
	ref: string
	name: string
	types?: EquinoxRewardType[]
}

export interface EquinoxCategory {
	ref: string
	name: string
	excludeConversion?: boolean
	typeGroups?: EquinoxTypeGroup[]
}

export interface EquinoxPartnerAttributes {
	ref: string
	name: string
	currency: string
}

export interface EquinoxTemplate {
	ref: string
	partner: string
	parent: string
	parentRef: string
	type: string
	value: string
	default?: boolean
}

export interface EquinoxPartnerOverview {
	partner: EquinoxPartnerAttributes
}

// GET /partners
export interface EquinoxPartnersResponse {
	partners?: EquinoxPartnerOverview[]
}

// GET /partners/:ref
export interface EquinoxPartnerResponse {
	partner: EquinoxPartnerAttributes
	rewards?: { categories?: EquinoxCategory[] }
	commerce?: { categories?: EquinoxCategory[] }
	properties?: EquinoxProperty[]
	templates?: EquinoxTemplate[]
}

export interface EquinoxAllocation {
	ref: string
	autoProvision?: boolean
	strategy: string
	available: number
	stock: number
	awarded: number
	claimed: number
	claimedAttempts: number
	redeemed: number
	expired: number
	rewardsLive: number
	startAt?: string
	endAt?: string
}

// GET /partners/:partner/types/:typeRef
export interface EquinoxTypeDetailResponse {
	type?: {
		ref: string
		validity: number
		validityUnit: string
		marketValue: string
		userCost: string
		partnerCost: string
		claimableHours: number
	}
	properties?: EquinoxProperty[]
	allocations?: EquinoxAllocation[]
}

// GET /partners/:partner/type-groups/:typeGroup/new-type
export interface EquinoxNewTypeResponse {
	properties?: EquinoxProperty[]
}

export interface EquinoxCampaign {
	ref: string
	name: string
	conversion: number
	startAt?: string
	endAt?: string
	default?: boolean
}

export interface EquinoxCampaignsResponse {
	campaigns?: EquinoxCampaign[]
}

export interface EquinoxCampaignPayload {
	name: string
	startAt: string
	endAt: string
	properties: { grandPrize: string; termsAndConditions: string }
}

export interface EquinoxReward {
	ref: string
	status: string
	type?: { ref: string; properties?: EquinoxRenderedTypeProperties }
	awardedAt?: string
	claimedAt?: string
	redeemedAt?: string
}

// GET /partners/:partner/users/:msisdn/rewards
export interface EquinoxUserRewardsResponse {
	categories?: { typeGroups?: { rewards?: EquinoxReward[] }[] }[]
}

export interface EquinoxRewardsMetric {
	localTimestamp: string
	awarded: number
	claimed: number
	claimAttempts: number
	redeemed: number
	expired: number
	apiRejected: number
	reminders: number
	autoProvisionErrors: number
}

// GET /partners/:partner/metrics/rewards
export interface EquinoxRewardsMetricsResponse {
	metrics?: EquinoxRewardsMetric[]
}

// PUT /partners/:partner. Equinox stores each property under its bare key, e.g. `ussd`.
export interface EquinoxUpdatePartnerPayload {
	name: string
	currency: string
	properties: Record<string, string>
}

// One row per allocation; every value is a string.
export interface EquinoxAllocationStockRow {
	reportTime: string
	partner: string
	voucherRef: string
	description: string
	voucherGroup: string
	voucherValue: string
	stockAllocated: string
	awarded: string
	provisioned: string
	instoreRedeemed: string
	redeemPercentage: string
	expired: string
	live: string
	currentStockAvailable: string
	lastProvisionedAt: string | null
	lastInstoreRedeemedAt: string | null
	allocationStatus: string
	// Spelled this way by the API.
	alocationStart: string
	alocationEnd: string
}

// GET /partners/:partner/reports/allocation-stock. `report` is left out when there are no rows.
export interface EquinoxAllocationStockResponse {
	report?: EquinoxAllocationStockRow[]
}

export interface EquinoxProvisionErrorReward {
	msisdn: string
	partner: string
	ref: string
	typeRef: string
	status: string
	createdAt?: string
	provision?: { status: string; createdAt?: string; providerClient?: string }
}

// GET /partners/:partner/provision-errors. `rewards` is left out when none failed.
export interface EquinoxProvisionErrorsResponse {
	rewards?: EquinoxProvisionErrorReward[]
}

export interface EquinoxMutationResponse {
	response?: { status: number; message?: string; error?: boolean; errorMessage?: string }
}
