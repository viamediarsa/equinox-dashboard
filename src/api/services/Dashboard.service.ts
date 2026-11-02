import { apiGet } from '../Api.handler'
import { isSampleMode } from '../Api.config'
import {
	ACTIVITY_BUCKETS,
	ENDPOINTS,
	EQUINOX_ENDPOINTS,
	INTERVAL_MINUTES,
	buildActivityParams,
} from '../Endpoints'
import { EquinoxMapper } from '../Equinox.mapper'
import type { EquinoxRewardsMetricsResponse } from '../Equinox.type'
import { mapWithConcurrency } from './Service.helper'
import type { Partner } from '@/redux/types/Partner.type'
import type { ActivityApiResponse, IntervalId } from '@/redux/types/Dashboard.type'

const REQUEST_CONCURRENCY = 6

export class DashboardService {
	// Live activity is built from each partner's reward metrics, so it needs the loaded partners.
	static getActivity = async (
		interval: IntervalId,
		partners: Partner[]
	): Promise<ActivityApiResponse> => {
		if (isSampleMode()) {
			return apiGet<ActivityApiResponse>(ENDPOINTS.ACTIVITY(), {
				params: buildActivityParams(interval),
			})
		}

		const results = await mapWithConcurrency(partners, REQUEST_CONCURRENCY, partner =>
			apiGet<EquinoxRewardsMetricsResponse>(EQUINOX_ENDPOINTS.REWARDS_METRICS(partner.ref))
		)

		if (partners.length > 0 && results.every(result => result.status === 'rejected')) {
			return { success: false }
		}

		const now = new Date()
		const activity = Object.fromEntries(
			partners.map((partner, index) => {
				const result = results[index]
				const metrics = result.status === 'fulfilled' ? (result.value.metrics ?? []) : []

				return [
					partner.ref,
					EquinoxMapper.toActivityPoints(
						metrics,
						INTERVAL_MINUTES[interval],
						ACTIVITY_BUCKETS,
						now
					),
				]
			})
		)

		return { success: true, activity, recent: EquinoxMapper.toRecentActivity(partners) }
	}
}
