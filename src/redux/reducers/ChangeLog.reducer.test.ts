import { describe, expect, it } from 'vitest'
import { CHANGE_LOG_LIMIT, changeLogReducer } from './ChangeLog.reducer'
import { addChangeLogEntry } from '../actions/ChangeLog.action'

describe('changeLogReducer', () => {
	it('adds the newest entry first and keeps at most CHANGE_LOG_LIMIT', () => {
		let state = changeLogReducer(
			undefined,
			addChangeLogEntry({ partner_ref: 'p', message: '0' })
		)

		for (let index = 1; index <= CHANGE_LOG_LIMIT; index++) {
			state = changeLogReducer(
				state,
				addChangeLogEntry({ partner_ref: 'p', message: String(index) })
			)
		}

		expect(state.entries).toHaveLength(CHANGE_LOG_LIMIT)
		expect(state.entries[0].message).toBe(String(CHANGE_LOG_LIMIT))
	})
})
