import { describe, expect, it } from 'vitest'
import { mergeDefaultSettings } from './Root.reducer'
import { DEFAULT_SETTINGS } from './Settings.reducer'
import type { SettingsState } from '../types/Settings.type'

// Transform test: give it what was saved, check what gets loaded back.
describe('mergeDefaultSettings', () => {
	it('keeps saved values and fills in thresholds added since they were saved', () => {
		const saved = {
			thresholds: { stock_critical: 5 },
			poll_seconds: 30,
		} as unknown as SettingsState

		const loaded = mergeDefaultSettings.out(saved, 'settings', {})

		expect(loaded.thresholds.stock_critical).toBe(5)
		expect(loaded.thresholds.high_expiry).toBe(DEFAULT_SETTINGS.thresholds.high_expiry)
		expect(loaded.poll_seconds).toBe(30)
	})
})
