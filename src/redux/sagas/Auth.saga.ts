import { call, put, takeLatest } from 'redux-saga/effects'
import { AuthService } from '@/api/services/Auth.service'
import type { SessionApiResponse } from '../types/Auth.type'
import { AUTH_ACTIONS, fetchSessionSuccess, fetchSessionFailure } from '../actions/Auth.action'

function* handleFetchSessionRequest() {
	try {
		const response: SessionApiResponse | null = yield call(AuthService.getSession)

		if (response === null) {
			yield put(fetchSessionSuccess(null, null))
			return
		}

		// On a 401 the API client is already redirecting to Draco login.
		if (!response.success) {
			if (!response.isUnauthorized) {
				yield put(fetchSessionFailure('Could not load your session. Please try again.'))
			}
			return
		}

		yield put(fetchSessionSuccess(response.user, response.tenant_partner))
	} catch {
		yield put(fetchSessionFailure('Could not load your session. Please try again.'))
	}
}

export function* authSaga() {
	yield takeLatest(AUTH_ACTIONS.FETCH_SESSION_REQUEST, handleFetchSessionRequest)
}
