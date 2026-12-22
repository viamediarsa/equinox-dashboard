import type { Endpoint } from '@/api/Api.handler'

// Routes of this app's own server (server/routes.js). Every one needs a Draco session, so they
// are all auth: true and a 401 sends the user to Draco login.
export const AUTH_ENDPOINTS = {
	SESSION: (): Endpoint => ({ path: '/auth/me', auth: true }),
}

// Pages (not API calls) served by the server's draco-auth middleware.
export const DRACO_LOGIN_URL = (redirectUrl: string) =>
	`/draco-login?redirect_url=${encodeURIComponent(redirectUrl)}`

export const LOGOUT_URL = '/logout'
