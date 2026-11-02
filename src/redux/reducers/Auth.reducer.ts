import type { AuthState, AuthUser } from '../types/Auth.type'
import { AUTH_ACTIONS } from '../actions/Auth.action'

const initialState: AuthState = {
	user: null,
	tenantPartner: null,
	isLoading: false,
	error: null,
}

type Action = { type: string; payload?: unknown }

export const authReducer = (state = initialState, action: Action): AuthState => {
	switch (action.type) {
		case AUTH_ACTIONS.FETCH_SESSION_REQUEST:
			return { ...state, isLoading: true, error: null }

		case AUTH_ACTIONS.FETCH_SESSION_SUCCESS: {
			const { user, tenantPartner } = action.payload as {
				user: AuthUser | null
				tenantPartner: string | null
			}
			return { ...state, user, tenantPartner, isLoading: false }
		}

		case AUTH_ACTIONS.FETCH_SESSION_FAILURE:
			return {
				...state,
				isLoading: false,
				error: (action.payload as { error: string }).error,
			}

		default:
			return state
	}
}
