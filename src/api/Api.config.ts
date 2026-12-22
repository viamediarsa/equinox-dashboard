import axios from 'axios'
import { ENV } from '@/config/Env'

// The one axios instance the whole app uses. ENV.API_URL is normally `/api`, this app's server.
export const apiClient = axios.create({
	baseURL: ENV.API_URL,
	// The server gathers every partner and voucher in one call, which can take a while.
	timeout: 60_000,
	headers: {
		'Content-Type': 'application/json',
		Accept: 'application/json',
	},
})

// Where the logged-in user's token comes from, for APIs that use one.
// Equinox signs in with a Draco session cookie instead, so main.tsx sets no getter here.
let tokenGetter: (() => string | null) | null = null

export const setTokenGetter = (getter: () => string | null) => {
	tokenGetter = getter
}

export const getAuthToken = (): string | null => tokenGetter?.() ?? null

// What to do when an auth: true request comes back 401 (session expired / missing).
// main.tsx sets this to send the user to Draco login.
let onUnauthorized: (() => void) | null = null

export const setOnUnauthorized = (handler: () => void) => {
	onUnauthorized = handler
}

export const handleUnauthorized = () => onUnauthorized?.()
