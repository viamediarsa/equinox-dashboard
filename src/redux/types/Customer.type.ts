export type CustomerRewardStatus =
	'AWARDED' | 'PROVISIONED' | 'CLAIMED' | 'REDEEMED' | 'EXPIRED' | 'FAILED'

export interface CustomerReward {
	ref: string
	partner_ref: string
	voucher_ref: string
	status: CustomerRewardStatus
	awarded_at: string | null
	claimed_at: string | null
	redeemed_at: string | null
	properties: {
		description: string
		validity: string
		discount: string
		discounted_price: string
		price: string
		value: string
		type: string
		category: string
		group: string
	}
}

export interface CustomerState {
	msisdn: string | null
	partnerRef: string | null
	rewards: CustomerReward[] | null
	isLoading: boolean
	isAwarding: boolean
	error: string | null
}
