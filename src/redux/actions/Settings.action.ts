import type { Settings } from '@/redux/types/Settings.type'

export const SETTINGS_ACTIONS = {
	SAVE_SETTINGS: '[SETTINGS] - SAVE_SETTINGS',
} as const

// Settings live in the store and redux-persist saves them, so saving needs no API call.
export const saveSettings = (settings: Settings) => ({
	type: SETTINGS_ACTIONS.SAVE_SETTINGS,
	payload: { settings },
})

export type SettingsAction = ReturnType<typeof saveSettings>
