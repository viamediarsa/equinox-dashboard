import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import IssueList from '@/components/shared/issue-list/IssueList.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import type { Issue, IssueSeverity } from '@/redux/types/Alert.type'

type FilterOption = { id: string; label: string }

type AlertsProps = {
	isLoading: boolean
	issueCount: number
	openCount: number
	sections: { severity: IssueSeverity; label: string; issues: Issue[] }[]
	acknowledgedIds: string[]
	partnerOptions: FilterOption[]
	partnerFilter: string
	typeOptions: FilterOption[]
	typeFilter: string
	search: string
	onSearchChange: (value: string) => void
	onPartnerFilterChange: (value: string) => void
	onTypeFilterChange: (value: string) => void
	onAcknowledge: (issueId: string) => void
	onUnacknowledge: (issueId: string) => void
}

function Alerts({
	isLoading,
	issueCount,
	openCount,
	sections,
	acknowledgedIds,
	partnerOptions,
	partnerFilter,
	typeOptions,
	typeFilter,
	search,
	onSearchChange,
	onPartnerFilterChange,
	onTypeFilterChange,
	onAcknowledge,
	onUnacknowledge,
}: AlertsProps) {
	const visibleSections = sections.filter(section => section.issues.length > 0)

	return (
		<>
			<PageHeader
				title="Alerts"
				subtitle={`${issueCount} issues · ${openCount} unacknowledged`}
				actions={
					<>
						<div className="relative w-full sm:w-56">
							<Search
								className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
								aria-hidden
							/>
							<Input
								type="search"
								value={search}
								onChange={event => onSearchChange(event.target.value)}
								placeholder="Search partner, voucher or issue"
								aria-label="Search alerts"
								className="bg-card pl-8"
							/>
						</div>
						<SearchableSelect
							className="w-44 bg-card"
							aria-label="Filter by partner"
							value={partnerFilter}
							options={partnerOptions.map(option => ({
								value: option.id,
								label: option.label,
							}))}
							searchPlaceholder="Search partners"
							onValueChange={onPartnerFilterChange}
						/>
						<SearchableSelect
							className="w-44 bg-card"
							aria-label="Filter by issue type"
							value={typeFilter}
							options={typeOptions.map(option => ({
								value: option.id,
								label: option.label,
							}))}
							searchPlaceholder="Search issue types"
							onValueChange={onTypeFilterChange}
						/>
					</>
				}
			/>

			{isLoading ? (
				<Skeleton className="h-64 rounded-xl" />
			) : visibleSections.length === 0 ? (
				<div className="rounded-xl border bg-card">
					<EmptyState>No issues match these filters. All clear.</EmptyState>
				</div>
			) : (
				<div className="space-y-4">
					{visibleSections.map(section => (
						<section
							key={section.severity}
							className="rounded-xl border bg-card px-4 py-3"
						>
							<h2 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
								{section.label} · {section.issues.length}
							</h2>
							<IssueList
								issues={section.issues}
								acknowledgedIds={acknowledgedIds}
								onAcknowledge={onAcknowledge}
								onUnacknowledge={onUnacknowledge}
							/>
						</section>
					))}
				</div>
			)}
		</>
	)
}

export default Alerts
