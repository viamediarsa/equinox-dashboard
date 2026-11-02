// Per-tenant branding, as on the legacy site: ViaMedia runs the shared admin, MTN its own.

export type TenantId = 'viamedia' | 'mtn'

export interface Tenant {
	id: TenantId
	name: string
	logo: string
	favicon: string
}

const TENANTS: Record<TenantId, Tenant> = {
	viamedia: {
		id: 'viamedia',
		name: 'ViaMedia',
		logo: '/tenants/logo-viamedia.png',
		favicon: '/tenants/favicon-viamedia.png',
	},
	mtn: {
		id: 'mtn',
		name: 'MTN',
		logo: '/tenants/logo-mtn.png',
		favicon: '/tenants/favicon-mtn.png',
	},
}

const isTenantId = (value: string): value is TenantId => value in TENANTS

// VITE_TENANT wins; otherwise MTN hosts get MTN branding and everything else ViaMedia.
const detectTenantId = (): TenantId => {
	const override = (import.meta.env.VITE_TENANT ?? '').toLowerCase()
	if (isTenantId(override)) return override

	return /(^|\.)mtn\.com$/i.test(window.location.hostname) ? 'mtn' : 'viamedia'
}

export const TENANT: Tenant = TENANTS[detectTenantId()]

export const applyTenantBranding = () => {
	document.title = `${TENANT.name} - Equinox`

	const favicon =
		document.querySelector<HTMLLinkElement>('link[rel="icon"]') ??
		document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' }))
	favicon.href = TENANT.favicon
	favicon.type = 'image/png'
}
