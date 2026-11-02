import { call, select, takeEvery } from 'redux-saga/effects'
import { ALERT_ACTIONS } from '../actions/Alert.action'
import { setStoredAcknowledged } from '../Alert.storage'
import type { RootState } from '../types/Root.type'

function* handlePersistAcknowledged() {
	const acknowledged: string[] = yield select((state: RootState) => state.alerts.acknowledged)
	yield call(setStoredAcknowledged, acknowledged)
}

export function* alertSaga() {
	yield takeEvery(
		[ALERT_ACTIONS.ACKNOWLEDGE_ALERT, ALERT_ACTIONS.UNACKNOWLEDGE_ALERT],
		handlePersistAcknowledged
	)
}
