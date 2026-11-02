export interface Campaign {
	ref: string
	name: string
	start_at: string | null
	end_at: string | null
	conversion: number
	is_default: boolean
	properties: {
		grand_prize: string
		terms_url: string
	}
}

export type CampaignPayload = Omit<Campaign, 'ref' | 'conversion' | 'is_default'>

export interface CampaignsApiResponseSuccess {
	success: true
	campaigns: Campaign[]
}

export interface CampaignsApiResponseFailure {
	success: false
	message?: string
}

export type CampaignsApiResponse = CampaignsApiResponseSuccess | CampaignsApiResponseFailure

export interface CampaignsState {
	byPartner: Record<string, Campaign[]>
	isLoading: boolean
	isSaving: boolean
	error: string | null
}
