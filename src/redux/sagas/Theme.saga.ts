import { call, takeLatest } from 'redux-saga/effects'
import { THEME_ACTIONS } from '../actions/Theme.action'
import { setStoredTheme } from '../Theme.storage'
import type { ThemeMode } from '../types/Theme.type'

function* handleSetTheme(action: { type: string; payload: { mode: ThemeMode } }) {
	yield call(setStoredTheme, action.payload.mode)
}

export function* themeSaga() {
	yield takeLatest(THEME_ACTIONS.SET_THEME, handleSetTheme)
}
