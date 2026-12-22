import { CHANGE_LOG_ACTIONS, type ChangeLogAction } from '@/redux/actions/ChangeLog.action'
import type { ChangeLogState } from '@/redux/types/ChangeLog.type'

// Only the newest entries are kept, so the saved log can't grow forever.
export const CHANGE_LOG_LIMIT = 200

// Persisted (PERSISTED_SLICES in Root.reducer.ts).
const initialState: ChangeLogState = { entries: [] }

export const changeLogReducer = (state = initialState, action: ChangeLogAction): ChangeLogState => {
	switch (action.type) {
		case CHANGE_LOG_ACTIONS.ADD_ENTRY:
			return { entries: [action.payload, ...state.entries].slice(0, CHANGE_LOG_LIMIT) }

		default:
			return state
	}
}
