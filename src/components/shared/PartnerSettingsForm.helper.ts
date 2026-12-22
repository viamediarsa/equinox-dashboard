import type { PartnerProperties, PartnerSettings } from '@/redux/types/Partner.type'

export type PartnerSettingsErrors = Partial<Record<'ussd' | 'terms_url', string>>

export const PROPERTY_OPTIONS: {
	key: keyof PartnerProperties
	label: string
	description: string
}[] = [
	{
		key: 'reminders',
		label: 'Reminders',
		description: 'Send SMS reminders before vouchers expire',
	},
	{ key: 'commerce', label: 'Commerce', description: 'Allow customers to purchase vouchers' },
	{ key: 'services', label: 'Services', description: 'Enable partner services menu' },
]

export const EMPTY_PARTNER_SETTINGS: PartnerSettings = {
	properties: { reminders: true, commerce: false, services: false },
	ussd: '',
	terms_url: '',
}

const USSD_PATTERN = /^\*\d+(\*\d+)*#$/

export const validatePartnerSettings = (settings: PartnerSettings): PartnerSettingsErrors => {
	const errors: PartnerSettingsErrors = {}

	if (!USSD_PATTERN.test(settings.ussd.trim())) {
		errors.ussd = 'Enter a USSD string like *120*1234#'
	}

	try {
		const url = new URL(settings.terms_url.trim())
		if (!url.protocol.startsWith('http')) throw new Error('Unsupported protocol')
	} catch {
		errors.terms_url = 'Enter a full URL starting with https://'
	}

	return errors
}
