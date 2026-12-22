import { CUSTOMER_ACTIONS, type CustomerAction } from '@/redux/actions/Customer.action'
import type { CustomerState } from '@/redux/types/Customer.type'

const initialState: CustomerState = {
	msisdn: null,
	partnerRef: null,
	rewards: null,
	isLoading: false,
	isAwarding: false,
	error: null,
}

export const customerReducer = (state = initialState, action: CustomerAction): CustomerState => {
	switch (action.type) {
		case CUSTOMER_ACTIONS.SEARCH_REWARDS_REQUEST:
			return {
				...state,
				msisdn: action.payload.msisdn,
				partnerRef: action.payload.partnerRef,
				isLoading: true,
				error: null,
			}

		case CUSTOMER_ACTIONS.SEARCH_REWARDS_SUCCESS:
			return { ...state, isLoading: false, rewards: action.payload }

		case CUSTOMER_ACTIONS.SEARCH_REWARDS_FAILURE:
			return { ...state, isLoading: false, rewards: [], error: action.payload.error }

		case CUSTOMER_ACTIONS.AWARD_REWARD_REQUEST:
			return { ...state, isAwarding: true, error: null }

		case CUSTOMER_ACTIONS.AWARD_REWARD_SUCCESS:
			return { ...state, isAwarding: false }

		case CUSTOMER_ACTIONS.AWARD_REWARD_FAILURE:
			return { ...state, isAwarding: false, error: action.payload.error }

		case CUSTOMER_ACTIONS.CLEAR_SEARCH:
			return initialState

		default:
			return state
	}
}
