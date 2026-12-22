import { SETTINGS_ACTIONS, type SettingsAction } from '@/redux/actions/Settings.action'
import type { Settings, SettingsState } from '@/redux/types/Settings.type'

export const DEFAULT_SETTINGS: Settings = {
	thresholds: {
		stock_critical: 10,
		stock_warning: 25,
		success_critical: 90,
		success_warning: 97,
		min_attempts: 20,
		ending_soon_days: 14,
		stock_out_days: 7,
		stalled_hours: 48,
		high_expiry: 40,
	},
	poll_seconds: 60,
}

// Persisted (PERSISTED_SLICES in Root.reducer.ts).
export const settingsReducer = (
	state: SettingsState = DEFAULT_SETTINGS,
	action: SettingsAction
): SettingsState => {
	switch (action.type) {
		case SETTINGS_ACTIONS.SAVE_SETTINGS:
			return action.payload.settings

		default:
			return state
	}
}
