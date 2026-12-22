import { put, takeLatest } from 'redux-saga/effects'
import { SETTINGS_ACTIONS } from '@/redux/actions/Settings.action'
import { addSystemNotification } from '@/redux/actions/Notification.action'

// The reducer stores the settings and redux-persist saves them. Health issues are worked out
// from the thresholds on the fly, so nothing needs reloading.
function* handleSaveSettings() {
	yield put(addSystemNotification({ type: 'success', title: 'Settings saved' }))
}

export function* settingsSaga() {
	yield takeLatest(SETTINGS_ACTIONS.SAVE_SETTINGS, handleSaveSettings)
}
