import type { Endpoint } from '@/api/Api.handler'

const enc = encodeURIComponent

export const CUSTOMER_ENDPOINTS = {
	REWARDS: (partnerRef: string, msisdn: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/users/${enc(msisdn)}/rewards`,
		auth: true,
	}),
}
