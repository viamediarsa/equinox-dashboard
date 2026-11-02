import type { Campaign, CampaignsState } from '../types/Campaign.type'
import { CAMPAIGN_ACTIONS } from '../actions/Campaign.action'

const initialState: CampaignsState = {
	byPartner: {},
	isLoading: false,
	isSaving: false,
	error: null,
}

type Action = { type: string; payload?: unknown }

export const campaignReducer = (state = initialState, action: Action): CampaignsState => {
	switch (action.type) {
		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_REQUEST:
			return { ...state, isLoading: true, error: null }

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_SUCCESS:
		case CAMPAIGN_ACTIONS.SAVE_CAMPAIGN_SUCCESS: {
			const payload = action.payload as { partnerRef: string; campaigns: Campaign[] }
			return {
				...state,
				isLoading: false,
				isSaving: false,
				byPartner: { ...state.byPartner, [payload.partnerRef]: payload.campaigns },
			}
		}

		case CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_FAILURE:
			return {
				...state,
				isLoading: false,
				error: (action.payload as { error: string }).error,
			}

		case CAMPAIGN_ACTIONS.CREATE_CAMPAIGN_REQUEST:
		case CAMPAIGN_ACTIONS.UPDATE_CAMPAIGN_REQUEST:
		case CAMPAIGN_ACTIONS.DELETE_CAMPAIGN_REQUEST:
			return { ...state, isSaving: true, error: null }

		case CAMPAIGN_ACTIONS.SAVE_CAMPAIGN_FAILURE:
			return {
				...state,
				isSaving: false,
				error: (action.payload as { error: string }).error,
			}

		default:
			return state
	}
}
