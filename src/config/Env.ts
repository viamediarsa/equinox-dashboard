// All env variables in one place. Use ENV.API_URL etc. everywhere else.
// They are fixed at build time (see .env.build and the Dockerfile).
const read = (value: string | undefined): string => (value ?? '').trim()

export const ENV = {
	// VITE_HTTP is the old name, still read so existing .env files keep working.
	API_URL: read(import.meta.env.VITE_API_URL ?? import.meta.env.VITE_HTTP),
	GTM_ID: read(import.meta.env.VITE_GTM_ID),

	// Single-partner (tenant) builds only show this partner.
	FILTER_PARTNER: read(import.meta.env.VITE_FILTER_PARTNER),

	// Branding override: viamedia | mtn. Empty = detect from the hostname.
	TENANT: read(import.meta.env.VITE_TENANT).toLowerCase(),
}
