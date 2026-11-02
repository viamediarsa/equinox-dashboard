import type {
	ActivityEvent,
	ActivityPoint,
	DashboardState,
	IntervalId,
} from '../types/Dashboard.type'
import { DASHBOARD_ACTIONS } from '../actions/Dashboard.action'

const initialState: DashboardState = {
	interval: '5m',
	activity: null,
	recent: null,
	isAutoRefresh: true,
	isLoading: false,
	lastUpdatedAt: null,
	error: null,
}

type Action = { type: string; payload?: unknown }

export const dashboardReducer = (state = initialState, action: Action): DashboardState => {
	switch (action.type) {
		case DASHBOARD_ACTIONS.FETCH_ACTIVITY_REQUEST:
			return { ...state, isLoading: true, error: null }

		case DASHBOARD_ACTIONS.FETCH_ACTIVITY_SUCCESS: {
			const payload = action.payload as {
				activity: Record<string, ActivityPoint[]>
				recent: ActivityEvent[]
				updatedAt: string
			}
			return {
				...state,
				isLoading: false,
				activity: payload.activity,
				recent: payload.recent,
				lastUpdatedAt: payload.updatedAt,
			}
		}

		case DASHBOARD_ACTIONS.FETCH_ACTIVITY_FAILURE:
			return {
				...state,
				isLoading: false,
				error: (action.payload as { error: string }).error,
			}

		case DASHBOARD_ACTIONS.SET_INTERVAL:
			return {
				...state,
				interval: (action.payload as { interval: IntervalId }).interval,
				activity: null,
			}

		case DASHBOARD_ACTIONS.SET_AUTO_REFRESH:
			return {
				...state,
				isAutoRefresh: (action.payload as { isAutoRefresh: boolean }).isAutoRefresh,
			}

		default:
			return state
	}
}
