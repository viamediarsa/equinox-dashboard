import 'dotenv/config'

// Server-only settings. Never prefix these with VITE_ in new deployments: Vite would bundle any
// VITE_ variable the client references. The legacy equinox-frontend names are still read so its
// existing .env works unchanged.
const env = (name, legacyName) => process.env[name] ?? process.env[legacyName] ?? ''

export const config = {
	port: Number(process.env.PORT ?? 8000),

	// Single-partner (tenant) deployments: the API only ever exposes this partner.
	filterPartner: env('FILTER_PARTNER', 'VITE_FILTER_PARTNER'),

	privateApi: {
		baseURL: env('EQUINOX_PRIVATE_URL', 'VITE_PRIVATE_HTTP'),
		username: env('EQUINOX_PRIVATE_USERNAME', 'VITE_PRIVATE_USERNAME'),
		password: env('EQUINOX_PRIVATE_PASSWORD', 'VITE_PRIVATE_PASSWORD'),
	},

	partnersApi: {
		baseURL: env('EQUINOX_PARTNERS_URL', 'VITE_PARTNERS_HTTP'),
		username: env('EQUINOX_PARTNERS_USERNAME', 'VITE_PARTNERS_USERNAME'),
		password: env('EQUINOX_PARTNERS_PASSWORD', 'VITE_PARTNERS_PASSWORD'),
	},

	// Announced to Draco on start-up, same set as the legacy site.
	permissions: ['admin', 'manager', 'permission_1', 'permission_2'],
}

const missing = [
	['DRACO_HOST', process.env.DRACO_HOST ?? process.env.DRACO_URL],
	['DRACO_API_KEY', process.env.DRACO_API_KEY],
	['EQUINOX_PRIVATE_URL', config.privateApi.baseURL],
	['EQUINOX_PARTNERS_URL', config.partnersApi.baseURL],
]
	.filter(([, value]) => !value)
	.map(([name]) => name)

if (missing.length > 0) {
	console.warn(`[config] Missing environment variables: ${missing.join(', ')}`)
}
