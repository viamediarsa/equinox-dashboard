import { apiDelete, apiGet, apiPost, apiPut } from '../Api.handler'
import { isSampleMode } from '../Api.config'
import { ENDPOINTS, EQUINOX_ENDPOINTS } from '../Endpoints'
import { EquinoxMapper } from '../Equinox.mapper'
import type { EquinoxCampaignsResponse, EquinoxMutationResponse } from '../Equinox.type'
import { toFailure } from './Service.helper'
import type { CampaignPayload, CampaignsApiResponse } from '@/redux/types/Campaign.type'

const fetchCampaigns = async (partnerRef: string): Promise<CampaignsApiResponse> => {
	const response = await apiGet<EquinoxCampaignsResponse>(EQUINOX_ENDPOINTS.CAMPAIGNS(partnerRef))

	return { success: true, campaigns: (response.campaigns ?? []).map(EquinoxMapper.toCampaign) }
}

// Runs a mutation on the Equinox API, then reloads the partner's campaigns.
const mutateAndRefetch = async (
	partnerRef: string,
	request: () => Promise<EquinoxMutationResponse>
): Promise<CampaignsApiResponse> => {
	try {
		const message = EquinoxMapper.toErrorMessage(await request())
		if (message) return { success: false, message }

		return await fetchCampaigns(partnerRef)
	} catch (error) {
		return toFailure(error)
	}
}

export class CampaignService {
	static getCampaigns = async (partnerRef: string): Promise<CampaignsApiResponse> => {
		if (isSampleMode()) return apiGet<CampaignsApiResponse>(ENDPOINTS.CAMPAIGNS(partnerRef))

		try {
			return await fetchCampaigns(partnerRef)
		} catch (error) {
			return toFailure(error)
		}
	}

	static createCampaign = async (
		partnerRef: string,
		campaign: CampaignPayload
	): Promise<CampaignsApiResponse> =>
		isSampleMode()
			? apiPost<CampaignsApiResponse, CampaignPayload>(
					ENDPOINTS.CAMPAIGNS(partnerRef),
					campaign
				)
			: mutateAndRefetch(partnerRef, () =>
					apiPost<EquinoxMutationResponse>(
						EQUINOX_ENDPOINTS.CAMPAIGNS(partnerRef),
						EquinoxMapper.fromCampaignPayload(campaign)
					)
				)

	static updateCampaign = async (
		partnerRef: string,
		campaignRef: string,
		campaign: CampaignPayload
	): Promise<CampaignsApiResponse> =>
		isSampleMode()
			? apiPut<CampaignsApiResponse, CampaignPayload>(
					ENDPOINTS.CAMPAIGN(partnerRef, campaignRef),
					campaign
				)
			: mutateAndRefetch(partnerRef, () =>
					apiPut<EquinoxMutationResponse>(
						EQUINOX_ENDPOINTS.CAMPAIGN(partnerRef, campaignRef),
						EquinoxMapper.fromCampaignPayload(campaign)
					)
				)

	static deleteCampaign = async (
		partnerRef: string,
		campaignRef: string
	): Promise<CampaignsApiResponse> =>
		isSampleMode()
			? apiDelete<CampaignsApiResponse>(ENDPOINTS.CAMPAIGN(partnerRef, campaignRef))
			: mutateAndRefetch(partnerRef, () =>
					apiDelete<EquinoxMutationResponse>(
						EQUINOX_ENDPOINTS.CAMPAIGN(partnerRef, campaignRef)
					)
				)
}
