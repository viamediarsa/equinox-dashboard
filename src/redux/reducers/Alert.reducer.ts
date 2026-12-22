import { ALERT_ACTIONS, type AlertAction } from '@/redux/actions/Alert.action'
import type { AlertState } from '@/redux/types/Alert.type'

// Persisted (PERSISTED_SLICES in Root.reducer.ts), so acknowledged alerts stay acknowledged.
const initialState: AlertState = { acknowledged: [] }

export const alertReducer = (state = initialState, action: AlertAction): AlertState => {
	switch (action.type) {
		case ALERT_ACTIONS.ACKNOWLEDGE_ALERT:
			if (state.acknowledged.includes(action.payload.id)) return state
			return { acknowledged: [...state.acknowledged, action.payload.id] }

		case ALERT_ACTIONS.UNACKNOWLEDGE_ALERT:
			return { acknowledged: state.acknowledged.filter(id => id !== action.payload.id) }

		default:
			return state
	}
}
