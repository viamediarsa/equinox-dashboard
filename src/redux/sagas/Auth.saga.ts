import { call, put, takeLatest } from 'redux-saga/effects'
import { apiGet, ApiError, errorMessage } from '@/api/Api.handler'
import { AUTH_ENDPOINTS } from '@/api/endpoints/Auth.endpoints'
import type { EquinoxSessionResponse } from '@/api/Equinox.type'
import { AUTH_ACTIONS, fetchSessionSuccess, fetchSessionFailure } from '@/redux/actions/Auth.action'

function* handleFetchSession() {
	try {
		const response: EquinoxSessionResponse = yield call(
			apiGet<EquinoxSessionResponse>,
			AUTH_ENDPOINTS.SESSION()
		)

		yield put(fetchSessionSuccess(response.user, response.tenant_partner))
	} catch (error) {
		// On a 401 the app is already on its way to Draco login.
		if (error instanceof ApiError && error.status === 401) return

		yield put(
			fetchSessionFailure(
				errorMessage(error, 'Could not load your session. Please try again.')
			)
		)
	}
}

export function* authSaga() {
	yield takeLatest(AUTH_ACTIONS.FETCH_SESSION_REQUEST, handleFetchSession)
}
