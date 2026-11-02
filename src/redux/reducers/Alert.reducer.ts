import type { AlertState } from '../types/Alert.type'
import { ALERT_ACTIONS } from '../actions/Alert.action'
import { getStoredAcknowledged } from '../Alert.storage'

const initialState: AlertState = { acknowledged: getStoredAcknowledged() }

type Action = { type: string; payload?: unknown }

export const alertReducer = (state = initialState, action: Action): AlertState => {
	switch (action.type) {
		case ALERT_ACTIONS.ACKNOWLEDGE_ALERT: {
			const { id } = action.payload as { id: string }
			if (state.acknowledged.includes(id)) return state
			return { acknowledged: [...state.acknowledged, id] }
		}

		case ALERT_ACTIONS.UNACKNOWLEDGE_ALERT:
			return {
				acknowledged: state.acknowledged.filter(
					id => id !== (action.payload as { id: string }).id
				),
			}

		default:
			return state
	}
}
