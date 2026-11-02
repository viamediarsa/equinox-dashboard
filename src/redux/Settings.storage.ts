import type { Settings } from './types/Settings.type'
import { readStoredJson, writeStoredJson } from './Storage.helper'

const SETTINGS_KEY = 'equinox_settings'

// When the build sets VITE_HTTP the API (and with it Draco login) is fixed: a value saved in the
// browser must not switch the app back to sample data.
export const ENV_API_BASE_URL: string = (import.meta.env.VITE_HTTP ?? '').trim()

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
	api_base_url: ENV_API_BASE_URL,
}

export const getStoredSettings = (): Settings => {
	const stored = readStoredJson<Partial<Settings>>(SETTINGS_KEY, {})

	return {
		...DEFAULT_SETTINGS,
		...stored,
		thresholds: { ...DEFAULT_SETTINGS.thresholds, ...stored.thresholds },
		api_base_url: ENV_API_BASE_URL || (stored.api_base_url ?? ''),
	}
}

export const setStoredSettings = (settings: Settings) => writeStoredJson(SETTINGS_KEY, settings)
