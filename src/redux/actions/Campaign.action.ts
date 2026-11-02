import type { Campaign, CampaignPayload } from '../types/Campaign.type'

export const CAMPAIGN_ACTIONS = {
	FETCH_CAMPAIGNS_REQUEST: '[CAMPAIGN] - FETCH_CAMPAIGNS_REQUEST',
	FETCH_CAMPAIGNS_SUCCESS: '[CAMPAIGN] - FETCH_CAMPAIGNS_SUCCESS',
	FETCH_CAMPAIGNS_FAILURE: '[CAMPAIGN] - FETCH_CAMPAIGNS_FAILURE',

	CREATE_CAMPAIGN_REQUEST: '[CAMPAIGN] - CREATE_CAMPAIGN_REQUEST',
	UPDATE_CAMPAIGN_REQUEST: '[CAMPAIGN] - UPDATE_CAMPAIGN_REQUEST',
	DELETE_CAMPAIGN_REQUEST: '[CAMPAIGN] - DELETE_CAMPAIGN_REQUEST',

	SAVE_CAMPAIGN_SUCCESS: '[CAMPAIGN] - SAVE_CAMPAIGN_SUCCESS',
	SAVE_CAMPAIGN_FAILURE: '[CAMPAIGN] - SAVE_CAMPAIGN_FAILURE',
} as const

export const fetchCampaignsRequest = (partnerRef: string) => ({
	type: CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_REQUEST,
	payload: { partnerRef },
})

export const fetchCampaignsSuccess = (partnerRef: string, campaigns: Campaign[]) => ({
	type: CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_SUCCESS,
	payload: { partnerRef, campaigns },
})

export const fetchCampaignsFailure = (error: string) => ({
	type: CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_FAILURE,
	payload: { error },
})

export const createCampaignRequest = (partnerRef: string, campaign: CampaignPayload) => ({
	type: CAMPAIGN_ACTIONS.CREATE_CAMPAIGN_REQUEST,
	payload: { partnerRef, campaign },
})

export const updateCampaignRequest = (
	partnerRef: string,
	campaignRef: string,
	campaign: CampaignPayload
) => ({
	type: CAMPAIGN_ACTIONS.UPDATE_CAMPAIGN_REQUEST,
	payload: { partnerRef, campaignRef, campaign },
})

export const deleteCampaignRequest = (partnerRef: string, campaignRef: string) => ({
	type: CAMPAIGN_ACTIONS.DELETE_CAMPAIGN_REQUEST,
	payload: { partnerRef, campaignRef },
})

export const saveCampaignSuccess = (partnerRef: string, campaigns: Campaign[]) => ({
	type: CAMPAIGN_ACTIONS.SAVE_CAMPAIGN_SUCCESS,
	payload: { partnerRef, campaigns },
})

export const saveCampaignFailure = (error: string) => ({
	type: CAMPAIGN_ACTIONS.SAVE_CAMPAIGN_FAILURE,
	payload: { error },
})
