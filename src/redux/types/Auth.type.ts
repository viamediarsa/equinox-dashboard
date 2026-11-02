export interface AuthUser {
	name: string
	surname: string
	email: string
	image_path: string | null
	permissions: string[]
}

export interface SessionApiResponseSuccess {
	success: true
	user: AuthUser
	tenant_partner: string | null
}

export interface SessionApiResponseFailure {
	success: false
	// The Draco session is missing or expired; the user has to sign in again.
	isUnauthorized?: boolean
}

export type SessionApiResponse = SessionApiResponseSuccess | SessionApiResponseFailure

export interface AuthState {
	user: AuthUser | null
	tenantPartner: string | null
	isLoading: boolean
	error: string | null
}
