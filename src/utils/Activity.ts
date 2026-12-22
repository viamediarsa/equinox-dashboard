import type { IntervalId } from '@/redux/types/Dashboard.type'

// The dashboard's activity chart: bucket size per interval, and how many buckets to show.
export const INTERVAL_MINUTES: Record<IntervalId, number> = {
	'1m': 1,
	'5m': 5,
	'15m': 15,
	'30m': 30,
	'1h': 60,
}

export const ACTIVITY_BUCKETS = 24
