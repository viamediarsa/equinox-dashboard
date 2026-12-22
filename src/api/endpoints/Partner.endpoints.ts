import type { Endpoint } from '@/api/Api.handler'

const enc = encodeURIComponent

// Routes of this app's own server (server/routes.js), which forwards to the Equinox private API.
export const PARTNER_ENDPOINTS = {
	// Every partner with its vouchers and failed provisions, gathered by the server.
	BUNDLES: (): Endpoint => ({ path: '/partner-bundles', auth: true }),
	BUNDLE: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/bundle`,
		auth: true,
	}),
	PARTNER: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}`,
		auth: true,
	}),
	NEW_TYPE: (partnerRef: string, typeGroupRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/type-groups/${enc(typeGroupRef)}/new-type`,
		auth: true,
	}),
	TYPES: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/types`,
		auth: true,
	}),
	ALLOCATIONS: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/allocations`,
		auth: true,
	}),
	TEMPLATES: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/templates`,
		auth: true,
	}),
	TEMPLATE: (partnerRef: string, templateRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/templates/${enc(templateRef)}`,
		auth: true,
	}),
	STOCK_REPORT: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/reports/allocation-stock`,
		auth: true,
	}),
}
