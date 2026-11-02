export type IntervalId = '1m' | '5m' | '15m' | '30m' | '1h'

export interface ActivityPoint {
	timestamp: string
	awarded: number
	claimed: number
	redeemed: number
	expired: number
	attempts: number
	reminders: number
	api_rejected: number
	auto_provision_errors: number
}

export type ActivityEventType = 'claimed' | 'redeemed'

export interface ActivityEvent {
	id: string
	partner_ref: string
	voucher_name: string
	type: ActivityEventType
	created_at: string
}

export interface ActivityApiResponseSuccess {
	success: true
	activity: Record<string, ActivityPoint[]>
	recent: ActivityEvent[]
}

export interface ActivityApiResponseFailure {
	success: false
}

export type ActivityApiResponse = ActivityApiResponseSuccess | ActivityApiResponseFailure

export interface DashboardState {
	interval: IntervalId
	activity: Record<string, ActivityPoint[]> | null
	recent: ActivityEvent[] | null
	isAutoRefresh: boolean
	isLoading: boolean
	lastUpdatedAt: string | null
	error: string | null
}
