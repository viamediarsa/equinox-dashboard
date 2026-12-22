import type { AuthUser } from '@/redux/types/Auth.type'

export const AUTH_ACTIONS = {
	FETCH_SESSION_REQUEST: '[AUTH] - FETCH_SESSION_REQUEST',
	FETCH_SESSION_SUCCESS: '[AUTH] - FETCH_SESSION_SUCCESS',
	FETCH_SESSION_FAILURE: '[AUTH] - FETCH_SESSION_FAILURE',
} as const

export const fetchSessionRequest = () => ({
	type: AUTH_ACTIONS.FETCH_SESSION_REQUEST,
})

export const fetchSessionSuccess = (user: AuthUser, tenantPartner: string | null) => ({
	type: AUTH_ACTIONS.FETCH_SESSION_SUCCESS,
	payload: { user, tenantPartner },
})

export const fetchSessionFailure = (error: string) => ({
	type: AUTH_ACTIONS.FETCH_SESSION_FAILURE,
	payload: { error },
})

export type AuthAction =
	| ReturnType<typeof fetchSessionRequest>
	| ReturnType<typeof fetchSessionSuccess>
	| ReturnType<typeof fetchSessionFailure>
