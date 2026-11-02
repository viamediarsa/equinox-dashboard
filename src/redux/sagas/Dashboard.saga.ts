import { call, put, select, takeLatest } from 'redux-saga/effects'
import { DashboardService } from '@/api/services/Dashboard.service'
import type { ActivityApiResponse, IntervalId } from '../types/Dashboard.type'
import type { Partner } from '../types/Partner.type'
import type { RootState } from '../types/Root.type'
import {
	DASHBOARD_ACTIONS,
	fetchActivityRequest,
	fetchActivitySuccess,
	fetchActivityFailure,
} from '../actions/Dashboard.action'
import { PARTNER_ACTIONS } from '../actions/Partner.action'

function* handleFetchActivityRequest() {
	try {
		const interval: IntervalId = yield select((state: RootState) => state.dashboard.interval)
		const partners: Partner[] | null = yield select(
			(state: RootState) => state.partners.partners
		)

		const response: ActivityApiResponse = yield call(
			DashboardService.getActivity,
			interval,
			partners ?? []
		)

		if (!response.success) {
			yield put(fetchActivityFailure('Could not load activity right now. Please try again.'))
			return
		}

		yield put(
			fetchActivitySuccess({
				activity: response.activity,
				recent: response.recent,
				updatedAt: new Date().toISOString(),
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
	yield takeLatest(DASHBOARD_ACTIONS.FETCH_ACTIVITY_REQUEST, handleFetchActivityRequest)
	yield takeLatest(DASHBOARD_ACTIONS.SET_INTERVAL, handleRefetchActivity)
	// Live activity is derived from the loaded partners, so refresh it once they arrive.
	yield takeLatest(PARTNER_ACTIONS.FETCH_PARTNERS_SUCCESS, handleRefetchActivity)
}
