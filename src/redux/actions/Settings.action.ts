import type { Settings } from '../types/Settings.type'

export const SETTINGS_ACTIONS = {
	SAVE_SETTINGS_REQUEST: '[SETTINGS] - SAVE_SETTINGS_REQUEST',
	SAVE_SETTINGS_SUCCESS: '[SETTINGS] - SAVE_SETTINGS_SUCCESS',
	SAVE_SETTINGS_FAILURE: '[SETTINGS] - SAVE_SETTINGS_FAILURE',
} as const

export const saveSettingsRequest = (settings: Settings) => ({
	type: SETTINGS_ACTIONS.SAVE_SETTINGS_REQUEST,
	payload: settings,
})

export const saveSettingsSuccess = (settings: Settings) => ({
	type: SETTINGS_ACTIONS.SAVE_SETTINGS_SUCCESS,
	payload: settings,
})

export const saveSettingsFailure = (error: string) => ({
	type: SETTINGS_ACTIONS.SAVE_SETTINGS_FAILURE,
	payload: { error },
})
