import { beforeEach, describe, expect, it } from 'vitest'
import type { PersistedState } from 'redux-persist'
import { migrateLegacyStorage } from './LegacyStorage'

describe('migrateLegacyStorage', () => {
	beforeEach(() => localStorage.clear())

	it('moves the old per-slice keys into the persisted state and removes them', async () => {
		localStorage.setItem('equinox_theme', JSON.stringify('dark'))
		localStorage.setItem('equinox_acknowledged_alerts', JSON.stringify(['a:1']))

		const migrated = (await migrateLegacyStorage(undefined)) as unknown as Record<
			string,
			unknown
		>

		expect(migrated.theme).toEqual({ mode: 'dark' })
		expect(migrated.alerts).toEqual({ acknowledged: ['a:1'] })
		expect(localStorage.getItem('equinox_theme')).toBeNull()
	})

	it('leaves state that redux-persist already saved alone', async () => {
		localStorage.setItem('equinox_theme', JSON.stringify('dark'))
		const saved = { _persist: { version: -1, rehydrated: false } } as PersistedState

		expect(await migrateLegacyStorage(saved)).toBe(saved)
	})

	it('returns nothing when there is nothing to migrate', async () => {
		expect(await migrateLegacyStorage(undefined)).toBeUndefined()
	})
})
