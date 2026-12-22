import type { Endpoint } from '@/api/Api.handler'

const enc = encodeURIComponent

export const CAMPAIGN_ENDPOINTS = {
	LIST: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/campaigns`,
		auth: true,
	}),
	BY_REF: (partnerRef: string, campaignRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/campaigns/${enc(campaignRef)}`,
		auth: true,
	}),
}
