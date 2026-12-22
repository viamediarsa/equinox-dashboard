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

// Equinox requires both dates on every create and update.
export type CampaignPayload = {
	name: string
	start_at: string
	end_at: string
	properties: Campaign['properties']
}

export interface CampaignsState {
	byPartner: Record<string, Campaign[]>
	isLoading: boolean
	isSaving: boolean
	// The campaign whose details (grand prize, terms) are loading for the edit dialog.
	loadingRef: string | null
	error: string | null
}
