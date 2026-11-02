import { useMemo, useState } from 'react'
import Alerts from '@/components/routes/layout/alerts/Alerts.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useIssues } from '@/hooks/useIssues'
import { acknowledgeAlert, unacknowledgeAlert } from '@/redux/actions/Alert.action'
import { ALL_FILTER, SEVERITY_SECTIONS, filterIssues, issueTypeOptions } from './Alerts.helper'

function AlertsContainer() {
	const dispatch = useAppDispatch()

	const partners = useAppSelector(state => state.partners.partners)
	const { issues, openIssues, acknowledged } = useIssues()

	const [partnerFilter, setPartnerFilter] = useState(ALL_FILTER)
	const [typeFilter, setTypeFilter] = useState(ALL_FILTER)
	const [search, setSearch] = useState('')

	const filteredIssues = useMemo(
		() => filterIssues(issues, partnerFilter, typeFilter, search),
		[issues, partnerFilter, typeFilter, search]
	)

	const sections = SEVERITY_SECTIONS.map(section => ({
		...section,
		issues: filteredIssues.filter(issue => issue.severity === section.severity),
	}))

	const partnerOptions = [
		{ id: ALL_FILTER, label: 'All partners' },
		...(partners ?? []).map(partner => ({ id: partner.ref, label: partner.name })),
	]

	return (
		<>
			<Alerts
				isLoading={partners === null}
				issueCount={issues.length}
				openCount={openIssues.length}
				sections={sections}
				acknowledgedIds={acknowledged}
				partnerOptions={partnerOptions}
				partnerFilter={partnerFilter}
				typeOptions={issueTypeOptions}
				typeFilter={typeFilter}
				search={search}
				onSearchChange={setSearch}
				onPartnerFilterChange={setPartnerFilter}
				onTypeFilterChange={setTypeFilter}
				onAcknowledge={id => dispatch(acknowledgeAlert(id))}
				onUnacknowledge={id => dispatch(unacknowledgeAlert(id))}
			/>
		</>
	)
}

export default AlertsContainer
