// The Draco user, from GET /api/auth/me.
export type AuthUser = {
	name: string
	surname: string
	email: string
	image_path: string | null
	permissions: string[]
}

export type AuthState = {
	user: AuthUser | null
	// Set on single-partner (tenant) deployments.
	tenantPartner: string | null
	isLoading: boolean
	error: string | null
}
