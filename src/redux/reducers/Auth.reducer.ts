import { AUTH_ACTIONS, type AuthAction } from '@/redux/actions/Auth.action'
import type { AuthState } from '@/redux/types/Auth.type'

// Not persisted: the Draco session cookie is the source of truth, checked on every load.
const initialState: AuthState = {
	user: null,
	tenantPartner: null,
	isLoading: false,
	error: null,
}

export const authReducer = (state = initialState, action: AuthAction): AuthState => {
	switch (action.type) {
		case AUTH_ACTIONS.FETCH_SESSION_REQUEST:
			return { ...state, isLoading: true, error: null }

		case AUTH_ACTIONS.FETCH_SESSION_SUCCESS:
			return {
				...state,
				user: action.payload.user,
				tenantPartner: action.payload.tenantPartner,
				isLoading: false,
			}

		case AUTH_ACTIONS.FETCH_SESSION_FAILURE:
			return { ...state, isLoading: false, error: action.payload.error }

		default:
			return state
	}
}
