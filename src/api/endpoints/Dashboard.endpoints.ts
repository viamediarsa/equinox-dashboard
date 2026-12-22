import type { Endpoint } from '@/api/Api.handler'

export const DASHBOARD_ENDPOINTS = {
	// Reward metrics for ?partners=a,b, keyed by partner ref.
	REWARDS_METRICS: (): Endpoint => ({ path: '/metrics/rewards', auth: true }),
}
