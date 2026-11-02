import { type Duration, differenceInCalendarDays, intervalToDuration } from 'date-fns'

type DurationUnit = { key: keyof Duration; long: string; short: string }

const DURATION_UNITS: DurationUnit[] = [
	{ key: 'years', long: 'year', short: 'y' },
	{ key: 'months', long: 'month', short: 'mo' },
	{ key: 'days', long: 'day', short: 'd' },
	{ key: 'hours', long: 'hour', short: 'h' },
]

const SMALL_DURATION_UNITS: DurationUnit[] = [
	{ key: 'minutes', long: 'minute', short: 'm' },
	{ key: 'seconds', long: 'second', short: 's' },
]

const CURRENCY_SYMBOLS: Record<string, string> = {
	ZAR: 'R',
	USD: '$',
	EUR: '€',
	GBP: '£',
}

export class Utils {
	static formatNumber = (value: number): string => {
		const compact = (amount: number) => amount.toFixed(1).replace(/\.0$/, '')

		if (Math.abs(value) >= 1_000_000) return `${compact(value / 1_000_000)}M`
		if (Math.abs(value) >= 100_000) return `${compact(value / 1_000)}K`
		return value.toLocaleString('en-US')
	}

	static formatFullNumber = (value: number): string => value.toLocaleString('en-US')

	static formatPercent = (value: number | null, digits = 1): string =>
		value === null ? '—' : `${value.toFixed(digits)}%`

	static formatSignedNumber = (value: number): string =>
		`${value >= 0 ? '+' : ''}${Utils.formatFullNumber(value)}`

	static formatCurrency = (amount: number, currency: string): string => {
		const symbol = CURRENCY_SYMBOLS[currency] ?? currency
		const compact =
			amount >= 1_000_000
				? `${(amount / 1_000_000).toFixed(1)}M`
				: amount >= 1_000
					? `${(amount / 1_000).toFixed(1)}K`
					: amount.toFixed(0)

		return `${symbol} ${compact.replace('.', ',')}`
	}

	static ratio = (numerator: number, denominator: number): number | null =>
		denominator > 0 ? (numerator / denominator) * 100 : null

	// "3 days 4 hours ago" or "in 2 months 1 day".
	static formatRelative = (iso: string | null, now: Date = new Date()): string => {
		if (!iso) return '—'

		const date = new Date(iso)
		const duration = Utils.formatDuration(date, now)
		return date <= now ? `${duration} ago` : `in ${duration}`
	}

	// Calendar-aware time between two dates in either order, e.g. "10 months 27 days 6 hours",
	// or "10mo 27d 6h" when `isShort`. Zero units are left out; spans under an hour fall back to
	// minutes, then seconds.
	static formatDuration = (start: Date, end: Date, isShort = false): string => {
		const [from, to] = start <= end ? [start, end] : [end, start]
		const duration = intervalToDuration({ start: from, end: to })
		const format = ({ key, long, short }: DurationUnit) => {
			const value = duration[key] ?? 0
			if (value === 0) return []
			return isShort ? [`${value}${short}`] : [`${value} ${long}${value === 1 ? '' : 's'}`]
		}

		const parts = DURATION_UNITS.flatMap(format)
		if (parts.length > 0) return parts.join(' ')

		const fallback = SMALL_DURATION_UNITS.map(format).find(part => part.length > 0)
		return fallback?.[0] ?? (isShort ? '0s' : '0 seconds')
	}

	// A number of hours, e.g. claimable hours or a day count × 24, measured from `from`.
	static formatHours = (hours: number, isShort = false, from: Date = new Date()): string =>
		Utils.formatDuration(from, new Date(from.getTime() + hours * 3_600_000), isShort)

	// A voucher's validity, e.g. 400 days → "1 year 1 month 4 days"; months and years stay as set.
	static formatValidity = (value: number, unit: string): string => {
		const hoursPerUnit = unit === 'day' ? 24 : unit === 'week' ? 24 * 7 : null
		if (hoursPerUnit !== null && value > 0) return Utils.formatHours(value * hoursPerUnit)

		return `${value} ${unit}${value === 1 ? '' : 's'}`
	}

	static formatDate = (iso: string): string => new Date(iso).toLocaleDateString('en-US')

	static daysUntil = (iso: string, now: Date = new Date()): number =>
		differenceInCalendarDays(new Date(iso), now)

	static toDateInputValue = (iso: string): string => iso.slice(0, 10)
}
