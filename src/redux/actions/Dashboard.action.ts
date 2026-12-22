import type { ActivityEvent, ActivityPoint, IntervalId } from '@/redux/types/Dashboard.type'

export const DASHBOARD_ACTIONS = {
	FETCH_ACTIVITY_REQUEST: '[DASHBOARD] - FETCH_ACTIVITY_REQUEST',
	FETCH_ACTIVITY_SUCCESS: '[DASHBOARD] - FETCH_ACTIVITY_SUCCESS',
	FETCH_ACTIVITY_FAILURE: '[DASHBOARD] - FETCH_ACTIVITY_FAILURE',

	SET_INTERVAL: '[DASHBOARD] - SET_INTERVAL',
	SET_AUTO_REFRESH: '[DASHBOARD] - SET_AUTO_REFRESH',
} as const

export const fetchActivityRequest = () => ({
	type: DASHBOARD_ACTIONS.FETCH_ACTIVITY_REQUEST,
})

export const fetchActivitySuccess = (payload: {
	activity: Record<string, ActivityPoint[]>
	recent: ActivityEvent[]
	updatedAt: string
}) => ({
	type: DASHBOARD_ACTIONS.FETCH_ACTIVITY_SUCCESS,
	payload,
})

export const fetchActivityFailure = (error: string) => ({
	type: DASHBOARD_ACTIONS.FETCH_ACTIVITY_FAILURE,
	payload: { error },
})

export const setDashboardInterval = (interval: IntervalId) => ({
	type: DASHBOARD_ACTIONS.SET_INTERVAL,
	payload: { interval },
})

export const setAutoRefresh = (isAutoRefresh: boolean) => ({
	type: DASHBOARD_ACTIONS.SET_AUTO_REFRESH,
	payload: { isAutoRefresh },
})

export type DashboardAction =
	| ReturnType<typeof fetchActivityRequest>
	| ReturnType<typeof fetchActivitySuccess>
	| ReturnType<typeof fetchActivityFailure>
	| ReturnType<typeof setDashboardInterval>
	| ReturnType<typeof setAutoRefresh>
