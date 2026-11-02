import type { Settings, Thresholds } from '@/redux/types/Settings.type'

export type SettingsForm = {
	thresholds: Record<keyof Thresholds, string>
	poll_seconds: string
	api_base_url: string
}

export type SettingsErrors = Partial<
	Record<keyof Thresholds | 'poll_seconds' | 'api_base_url', string>
>

export const MIN_POLL_SECONDS = 10

export const thresholdFields: {
	key: keyof Thresholds
	label: string
	hint: string
	isPercent?: boolean
}[] = [
	{
		key: 'stock_critical',
		label: 'Stock critical below (%)',
		hint: 'Active vouchers below this stock % are critical',
		isPercent: true,
	},
	{
		key: 'stock_warning',
		label: 'Stock warning below (%)',
		hint: 'Active vouchers below this stock % are a warning',
		isPercent: true,
	},
	{
		key: 'success_critical',
		label: 'Success rate critical below (%)',
		hint: 'Requires minimum attempts',
		isPercent: true,
	},
	{
		key: 'success_warning',
		label: 'Success rate warning below (%)',
		hint: 'Also drawn on the dashboard trend',
		isPercent: true,
	},
	{
		key: 'min_attempts',
		label: 'Minimum claim attempts',
		hint: 'Volume needed before judging success rate',
	},
	{
		key: 'ending_soon_days',
		label: 'Campaign ending soon (days)',
		hint: 'Warn when the end date is within this many days',
	},
	{
		key: 'stock_out_days',
		label: 'Projected stock-out (days)',
		hint: 'Warn when stock runs out within this many days',
	},
	{
		key: 'stalled_hours',
		label: 'Stalled after (hours)',
		hint: 'Warn when an active voucher has no claims',
	},
	{
		key: 'high_expiry',
		label: 'High expiry rate above (%)',
		hint: 'Expired as % of claimed',
		isPercent: true,
	},
]

export const toSettingsForm = (settings: Settings): SettingsForm => ({
	thresholds: Object.fromEntries(
		Object.entries(settings.thresholds).map(([key, value]) => [key, String(value)])
	) as SettingsForm['thresholds'],
	poll_seconds: String(settings.poll_seconds),
	api_base_url: settings.api_base_url,
})

export const parseSettingsForm = (
	form: SettingsForm
): { settings: Settings | null; errors: SettingsErrors } => {
	const errors: SettingsErrors = {}
	const thresholds = {} as Thresholds

	thresholdFields.forEach(field => {
		const value = Number(form.thresholds[field.key])

		if (form.thresholds[field.key].trim() === '' || !Number.isFinite(value) || value < 0) {
			errors[field.key] = 'Enter a number of 0 or more'
		} else if (field.isPercent && value > 100) {
			errors[field.key] = 'Enter a percentage up to 100'
		}

		thresholds[field.key] = value
	})

	if (!errors.stock_warning && thresholds.stock_warning < thresholds.stock_critical) {
		errors.stock_warning = 'Must be at least the critical threshold'
	}

	if (!errors.success_warning && thresholds.success_warning < thresholds.success_critical) {
		errors.success_warning = 'Must be at least the critical threshold'
	}

	const pollSeconds = Number(form.poll_seconds)
	if (!Number.isInteger(pollSeconds) || pollSeconds < MIN_POLL_SECONDS) {
		errors.poll_seconds = `Enter a whole number of at least ${MIN_POLL_SECONDS}`
	}

	// A path such as `/api` targets this app's own server.
	const apiBaseUrl = form.api_base_url.trim()
	if (apiBaseUrl && !apiBaseUrl.startsWith('/')) {
		try {
			new URL(apiBaseUrl)
		} catch {
			errors.api_base_url = 'Enter /api or a full URL, e.g. https://api.example.com'
		}
	}

	if (Object.keys(errors).length > 0) return { settings: null, errors }

	return {
		settings: { thresholds, poll_seconds: pollSeconds, api_base_url: apiBaseUrl },
		errors,
	}
}
