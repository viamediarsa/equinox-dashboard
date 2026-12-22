import { CAMPAIGN_ACTIONS, type CampaignAction } from '@/redux/actions/Campaign.action'
import type { Campaign, CampaignsState } from '@/redux/types/Campaign.type'

const initialState: CampaignsState = {
	byPartner: {},
	isLoading: false,
	isSaving: false,
	loadingRef: null,
	error: null,
}

const replaceCampaign = (campaigns: Campaign[] = [], campaign: Campaign) =>
	campaigns.map(item => (item.ref === campaign.ref ? campaign : item))

export const campaignReducer = (state = initialState, action: CampaignAction): CampaignsState => {
	switch (action.type) {
		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_REQUEST:
			return { ...state, isLoading: true, error: null }

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_SUCCESS:
		case CAMPAIGN_ACTIONS.SAVE_CAMPAIGN_SUCCESS:
			return {
				...state,
				isLoading: false,
				isSaving: false,
				byPartner: {
					...state.byPartner,
					[action.payload.partnerRef]: action.payload.campaigns,
				},
			}

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_FAILURE:
			return { ...state, isLoading: false, error: action.payload.error }

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGN_REQUEST:
			return { ...state, loadingRef: action.payload.campaignRef, error: null }

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGN_SUCCESS: {
			const { partnerRef, campaign } = action.payload
			return {
				...state,
				loadingRef: null,
				byPartner: {
					...state.byPartner,
					[partnerRef]: replaceCampaign(state.byPartner[partnerRef], campaign),
				},
			}
		}

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGN_FAILURE:
			return { ...state, loadingRef: null, error: action.payload.error }

		case CAMPAIGN_ACTIONS.CREATE_CAMPAIGN_REQUEST:
		case CAMPAIGN_ACTIONS.UPDATE_CAMPAIGN_REQUEST:
		case CAMPAIGN_ACTIONS.DELETE_CAMPAIGN_REQUEST:
			return { ...state, isSaving: true, error: null }

		case CAMPAIGN_ACTIONS.SAVE_CAMPAIGN_FAILURE:
			return { ...state, isSaving: false, error: action.payload.error }

		default:
			return state
	}
}
