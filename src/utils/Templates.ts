import type { TemplateType } from '@/redux/types/Partner.type'

export const TEMPLATE_TYPES: TemplateType[] = [
	'AWARDED',
	'CLAIMED',
	'REMINDER',
	'DESCRIPTION',
	'PURCHASED',
	'WELCOME',
	'NOTIFICATION',
	'CUSTOM',
]

// Core message types always have a platform default a partner can override.
export const CORE_TEMPLATE_TYPES: TemplateType[] = [
	'AWARDED',
	'CLAIMED',
	'REMINDER',
	'DESCRIPTION',
	'PURCHASED',
]

export const DEFAULT_TEMPLATES: Partial<Record<TemplateType, string>> = {
	AWARDED:
		"Congrats! You've earned a {{TYPE}} reward from {{CAMPAIGN}}. Dial {{USSD}} to claim before {{EXPIRES}}.",
	CLAIMED: 'Your {{TYPE}} voucher is {{VOUCHER}}. Valid until {{EXPIRES}}. T&Cs apply.',
	REMINDER:
		'Reminder: your {{TYPE}} voucher {{VOUCHER}} expires on {{EXPIRES}}. Use it in store soon!',
	DESCRIPTION: '{{TYPE}} voucher for {{CAMPAIGN}}',
	PURCHASED: 'Thanks for your purchase! Your {{TYPE}} voucher code is {{VOUCHER}}.',
}

const PREVIEW_VALUES: Record<string, string> = {
	TYPE: 'R100',
	CAMPAIGN: 'Winter Rewards',
	USSD: '*120*1234#',
	EXPIRES: '31 Dec 2026',
	VOUCHER: 'VX7-4K2P-9QM',
}

export const TEMPLATE_PLACEHOLDERS = Object.keys(PREVIEW_VALUES).map(key => `{{${key}}}`)

const GSM_SEGMENT_LENGTH = 160
const GSM_MULTIPART_LENGTH = 153

export const renderTemplatePreview = (template: string, ussd: string): string =>
	template.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
		key === 'USSD' && ussd ? ussd : (PREVIEW_VALUES[key] ?? match)
	)

export const countSmsSegments = (message: string): number =>
	message.length <= GSM_SEGMENT_LENGTH ? 1 : Math.ceil(message.length / GSM_MULTIPART_LENGTH)

export const describePreview = (template: string, ussd: string) => {
	const preview = renderTemplatePreview(template, ussd)
	const segments = countSmsSegments(preview)

	return {
		preview,
		meta: `${preview.length} chars · ${segments} SMS segment${segments === 1 ? '' : 's'}`,
	}
}
