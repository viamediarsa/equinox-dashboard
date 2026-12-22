export type Thresholds = {
	stock_critical: number
	stock_warning: number
	success_critical: number
	success_warning: number
	min_attempts: number
	ending_soon_days: number
	stock_out_days: number
	stalled_hours: number
	high_expiry: number
}

export type Settings = {
	thresholds: Thresholds
	poll_seconds: number
}

export type SettingsState = Settings
