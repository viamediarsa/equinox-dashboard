import type { CustomerReward, CustomerState } from '../types/Customer.type'
import { CUSTOMER_ACTIONS } from '../actions/Customer.action'

const initialState: CustomerState = {
	msisdn: null,
	partnerRef: null,
	rewards: null,
	isLoading: false,
	isAwarding: false,
	error: null,
}

type Action = { type: string; payload?: unknown }

export const customerReducer = (state = initialState, action: Action): CustomerState => {
	switch (action.type) {
		case CUSTOMER_ACTIONS.SEARCH_REWARDS_REQUEST: {
			const payload = action.payload as { msisdn: string; partnerRef: string }
			return {
				...state,
				msisdn: payload.msisdn,
				partnerRef: payload.partnerRef,
				isLoading: true,
				error: null,
			}
		}

		case CUSTOMER_ACTIONS.SEARCH_REWARDS_SUCCESS:
			return { ...state, isLoading: false, rewards: action.payload as CustomerReward[] }

		case CUSTOMER_ACTIONS.SEARCH_REWARDS_FAILURE:
			return {
				...state,
				isLoading: false,
				rewards: [],
				error: (action.payload as { error: string }).error,
			}

		case CUSTOMER_ACTIONS.AWARD_REWARD_REQUEST:
			return { ...state, isAwarding: true, error: null }

		case CUSTOMER_ACTIONS.AWARD_REWARD_SUCCESS:
			return { ...state, isAwarding: false }

		case CUSTOMER_ACTIONS.AWARD_REWARD_FAILURE:
			return {
				...state,
				isAwarding: false,
				error: (action.payload as { error: string }).error,
			}

		case CUSTOMER_ACTIONS.CLEAR_SEARCH:
			return initialState

		default:
			return state
	}
}
