import { call, put, select, takeLatest } from 'redux-saga/effects'
import { apiGet } from '@/api/Api.handler'
import { DASHBOARD_ENDPOINTS } from '@/api/endpoints/Dashboard.endpoints'
import { EquinoxMapper } from '@/api/Equinox.mapper'
import type { EquinoxRewardsMetricsResponse } from '@/api/Equinox.type'
import { ACTIVITY_BUCKETS, INTERVAL_MINUTES } from '@/utils/Activity'
import type { IntervalId } from '@/redux/types/Dashboard.type'
import type { Partner } from '@/redux/types/Partner.type'
import type { RootState } from '@/redux/types/Root.type'
import {
	DASHBOARD_ACTIONS,
	fetchActivityRequest,
	fetchActivitySuccess,
	fetchActivityFailure,
} from '@/redux/actions/Dashboard.action'
import { PARTNER_ACTIONS } from '@/redux/actions/Partner.action'

// Live activity is built from each loaded partner's reward metrics, bucketed per interval.
function* handleFetchActivity() {
	try {
		const interval: IntervalId = yield select((state: RootState) => state.dashboard.interval)
		const partners: Partner[] | null = yield select(
			(state: RootState) => state.partners.partners
		)
		const list = partners ?? []

		// One request: the server fetches every partner's metrics.
		const { metrics }: EquinoxRewardsMetricsResponse = yield call(
			apiGet<EquinoxRewardsMetricsResponse>,
			DASHBOARD_ENDPOINTS.REWARDS_METRICS(),
			{ partners: list.map(partner => partner.ref).join(',') }
		)

		const now = new Date()
		const activity = Object.fromEntries(
			list.map(partner => [
				partner.ref,
				EquinoxMapper.toActivityPoints(
					metrics[partner.ref] ?? [],
					INTERVAL_MINUTES[interval],
					ACTIVITY_BUCKETS,
					now
				),
			])
		)

		yield put(
			fetchActivitySuccess({
				activity,
				recent: EquinoxMapper.toRecentActivity(list),
				updatedAt: now.toISOString(),
			})
		)
	} catch {
		yield put(fetchActivityFailure('Could not load activity right now. Please try again.'))
	}
}

function* handleRefetchActivity() {
	yield put(fetchActivityRequest())
}

export function* dashboardSaga() {
	yield takeLatest(DASHBOARD_ACTIONS.FETCH_ACTIVITY_REQUEST, handleFetchActivity)
	yield takeLatest(DASHBOARD_ACTIONS.SET_INTERVAL, handleRefetchActivity)
	// Live activity is derived from the loaded partners, so refresh it once they arrive.
	yield takeLatest(PARTNER_ACTIONS.FETCH_PARTNERS_SUCCESS, handleRefetchActivity)
}
