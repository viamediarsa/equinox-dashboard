import type { Campaign, CampaignPayload } from '@/redux/types/Campaign.type'
import { Utils } from '@/utils/Utils'

export type CampaignForm = {
	name: string
	start_at: string
	end_at: string
	grand_prize: string
	terms_url: string
}

export type CampaignFormErrors = Partial<Record<keyof CampaignForm, string>>

export const EMPTY_CAMPAIGN_FORM: CampaignForm = {
	name: '',
	start_at: '',
	end_at: '',
	grand_prize: '',
	terms_url: '',
}

export const toCampaignForm = (campaign: Campaign): CampaignForm => ({
	name: campaign.name,
	start_at: campaign.start_at ? Utils.toDateInputValue(campaign.start_at) : '',
	end_at: campaign.end_at ? Utils.toDateInputValue(campaign.end_at) : '',
	grand_prize: campaign.properties.grand_prize,
	terms_url: campaign.properties.terms_url,
})

export const parseCampaignForm = (
	form: CampaignForm
): { campaign: CampaignPayload | null; errors: CampaignFormErrors } => {
	const errors: CampaignFormErrors = {}

	if (form.name.trim().length === 0) errors.name = 'Name is required'

	// Equinox requires both dates on every campaign.
	if (!form.start_at) errors.start_at = 'Start date is required'
	if (!form.end_at) errors.end_at = 'End date is required'

	if (form.start_at && form.end_at && form.end_at <= form.start_at) {
		errors.end_at = 'The end date must be after the start date'
	}

	if (form.terms_url.trim()) {
		try {
			new URL(form.terms_url.trim())
		} catch {
			errors.terms_url = 'Enter a full URL starting with https://'
		}
	}

	if (Object.keys(errors).length > 0) return { campaign: null, errors }

	return {
		campaign: {
			name: form.name.trim(),
			start_at: new Date(`${form.start_at}T00:00:00`).toISOString(),
			end_at: new Date(`${form.end_at}T23:59:59`).toISOString(),
			properties: {
				grand_prize: form.grand_prize.trim(),
				terms_url: form.terms_url.trim(),
			},
		},
		errors,
	}
}

export const formatCampaignPeriod = (campaign: Campaign) =>
	campaign.start_at || campaign.end_at
		? `${campaign.start_at ? Utils.formatDate(campaign.start_at) : '—'} – ${
				campaign.end_at ? Utils.formatDate(campaign.end_at) : '—'
			}`
		: 'Always on'
