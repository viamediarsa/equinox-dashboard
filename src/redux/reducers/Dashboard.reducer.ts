import { DASHBOARD_ACTIONS, type DashboardAction } from '@/redux/actions/Dashboard.action'
import type { DashboardState } from '@/redux/types/Dashboard.type'

const initialState: DashboardState = {
	interval: '5m',
	activity: null,
	recent: null,
	isAutoRefresh: true,
	isLoading: false,
	lastUpdatedAt: null,
	error: null,
}

export const dashboardReducer = (state = initialState, action: DashboardAction): DashboardState => {
	switch (action.type) {
		case DASHBOARD_ACTIONS.FETCH_ACTIVITY_REQUEST:
			return { ...state, isLoading: true, error: null }

		case DASHBOARD_ACTIONS.FETCH_ACTIVITY_SUCCESS:
			return {
				...state,
				isLoading: false,
				activity: action.payload.activity,
				recent: action.payload.recent,
				lastUpdatedAt: action.payload.updatedAt,
			}

		case DASHBOARD_ACTIONS.FETCH_ACTIVITY_FAILURE:
			return { ...state, isLoading: false, error: action.payload.error }

		case DASHBOARD_ACTIONS.SET_INTERVAL:
			return { ...state, interval: action.payload.interval, activity: null }

		case DASHBOARD_ACTIONS.SET_AUTO_REFRESH:
			return { ...state, isAutoRefresh: action.payload.isAutoRefresh }

		default:
			return state
	}
}
