import type { Issue, IssueSeverity, IssueType } from '@/redux/types/Alert.type'
import { ISSUE_LABELS } from '@/utils/Health'
import { issueSearchText } from '@/utils/ListFilters'

export const ALL_FILTER = 'all'

export const issueTypeOptions: { id: IssueType | typeof ALL_FILTER; label: string }[] = [
	{ id: ALL_FILTER, label: 'All issue types' },
	...(Object.keys(ISSUE_LABELS) as IssueType[]).map(type => ({
		id: type,
		label: ISSUE_LABELS[type],
	})),
]

export const SEVERITY_SECTIONS: { severity: IssueSeverity; label: string }[] = [
	{ severity: 'critical', label: 'Critical' },
	{ severity: 'warning', label: 'Warning' },
]

export const filterIssues = (
	issues: Issue[],
	partnerRef: string,
	issueType: string,
	search: string
): Issue[] => {
	const query = search.trim().toLowerCase()

	return issues.filter(
		issue =>
			(partnerRef === ALL_FILTER || issue.partner_ref === partnerRef) &&
			(issueType === ALL_FILTER || issue.type === issueType) &&
			(!query || issueSearchText(issue).toLowerCase().includes(query))
	)
}
