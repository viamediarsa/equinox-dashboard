import type { Settings, SettingsState } from '../types/Settings.type'
import { SETTINGS_ACTIONS } from '../actions/Settings.action'
import { getStoredSettings } from '../Settings.storage'

const initialState: SettingsState = {
	...getStoredSettings(),
	isSaving: false,
}

type Action = { type: string; payload?: unknown }

export const settingsReducer = (state = initialState, action: Action): SettingsState => {
	switch (action.type) {
		case SETTINGS_ACTIONS.SAVE_SETTINGS_REQUEST:
			return { ...state, isSaving: true }

		case SETTINGS_ACTIONS.SAVE_SETTINGS_SUCCESS:
			return { ...(action.payload as Settings), isSaving: false }

		case SETTINGS_ACTIONS.SAVE_SETTINGS_FAILURE:
			return { ...state, isSaving: false }

		default:
			return state
	}
}
