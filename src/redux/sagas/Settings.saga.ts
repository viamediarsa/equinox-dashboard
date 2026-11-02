import { call, put, takeLatest } from 'redux-saga/effects'
import { setApiBaseUrl } from '@/api/Api.config'
import { setStoredSettings } from '../Settings.storage'
import type { Settings } from '../types/Settings.type'
import {
	SETTINGS_ACTIONS,
	saveSettingsSuccess,
	saveSettingsFailure,
} from '../actions/Settings.action'
import { addSystemNotification } from '../actions/Notification.action'
import { fetchPartnersRequest } from '../actions/Partner.action'
import { fetchActivityRequest } from '../actions/Dashboard.action'

function* handleSaveSettingsRequest(action: { type: string; payload: Settings }) {
	try {
		const settings = action.payload

		yield call(setStoredSettings, settings)
		yield call(setApiBaseUrl, settings.api_base_url)
		yield put(saveSettingsSuccess(settings))
		yield put(addSystemNotification({ type: 'success', title: 'Settings saved' }))

		yield put(fetchPartnersRequest())
		yield put(fetchActivityRequest())
	} catch {
		yield put(saveSettingsFailure('Could not save settings. Please try again.'))
		yield put(
			addSystemNotification({
				type: 'error',
				title: 'Could not save settings',
				message: 'Please try again.',
			})
		)
	}
}

export function* settingsSaga() {
	yield takeLatest(SETTINGS_ACTIONS.SAVE_SETTINGS_REQUEST, handleSaveSettingsRequest)
}
