import type { Issue } from '@/redux/types/Alert.type'
import { ALL_FILTER } from '@/hooks/useListFilter'
import { ISSUE_LABELS } from './Health'

// Search text and filters shared by every card that lists issues.

export const issueSearchText = (issue: Issue) =>
	[
		issue.partner_name,
		issue.voucher_name,
		issue.voucher_ref,
		ISSUE_LABELS[issue.type],
		issue.message,
	].join(' ')

export const ISSUE_SEVERITY_OPTIONS = [
	{ id: ALL_FILTER, label: 'All severities' },
	{ id: 'critical', label: 'Critical' },
	{ id: 'warning', label: 'Warning' },
]

export const matchesIssueSeverity = (issue: Issue, severity: string) => issue.severity === severity
