import type React from 'react'
import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import AddPartnerSheet, {
	type AddPartnerErrors,
} from '@/components/shared/add-partner-sheet/AddPartnerSheet.component'
import type {
	PartnerFilter,
	PartnerRow,
	PartnerSortKey,
	PartnerViewMode,
	SortDirection,
} from '@/containers/routes/layout/partners/Partners.helper'
import type { CreatePartnerPayload, PartnerProperties } from '@/redux/types/Partner.type'
import type { Thresholds } from '@/redux/types/Settings.type'
import PartnersTable from './PartnersTable.component'
import PartnerCard from './PartnerCard.component'

type PartnersProps = {
	isLoading: boolean
	rows: PartnerRow[]
	totalCount: number
	attentionCount: number
	viewMode: PartnerViewMode
	filters: { id: PartnerFilter; label: string }[]
	filterCounts: Record<PartnerFilter, number>
	activeFilter: PartnerFilter
	search: string
	columns: { key: PartnerSortKey; label: string; numeric?: boolean }[]
	sortKey: PartnerSortKey
	sortDirection: SortDirection
	thresholds: Thresholds
	isAddPartnerOpen: boolean
	newPartner: CreatePartnerPayload
	newPartnerErrors: AddPartnerErrors
	isSaving: boolean
	deletingPartnerName: string | null
	onViewModeChange: (mode: PartnerViewMode) => void
	onFilterChange: (filter: PartnerFilter) => void
	onSearchChange: (value: string) => void
	onSortChange: (key: PartnerSortKey) => void
	onAddPartnerOpenChange: (open: boolean) => void
	onNewPartnerFieldChange: (
		key: 'ref' | 'name' | 'currency' | 'ussd' | 'terms_url',
		value: string
	) => void
	onNewPartnerPropertyChange: (key: keyof PartnerProperties, value: boolean) => void
	onCreatePartnerSubmit: (event: React.FormEvent<HTMLFormElement>) => void
	onDeleteClick: (partnerRef: string) => void
	onDeleteOpenChange: (open: boolean) => void
	onConfirmDelete: () => void
}

function Partners({
	isLoading,
	rows,
	totalCount,
	attentionCount,
	viewMode,
	filters,
	filterCounts,
	activeFilter,
	search,
	columns,
	sortKey,
	sortDirection,
	thresholds,
	isAddPartnerOpen,
	newPartner,
	newPartnerErrors,
	isSaving,
	deletingPartnerName,
	onViewModeChange,
	onFilterChange,
	onSearchChange,
	onSortChange,
	onAddPartnerOpenChange,
	onNewPartnerFieldChange,
	onNewPartnerPropertyChange,
	onCreatePartnerSubmit,
	onDeleteClick,
	onDeleteOpenChange,
	onConfirmDelete,
}: PartnersProps) {
	return (
		<>
			<PageHeader
				title="Partners"
				subtitle={`${totalCount} partners · ${attentionCount} need attention`}
				actions={
					<>
						<div className="flex rounded-lg border bg-card p-0.5">
							{(
								[
									{ mode: 'table', icon: List, label: 'table view' },
									{ mode: 'cards', icon: LayoutGrid, label: 'cards view' },
								] as const
							).map(option => (
								<button
									key={option.mode}
									type="button"
									aria-label={option.label}
									aria-pressed={viewMode === option.mode}
									onClick={() => onViewModeChange(option.mode)}
									className={cn(
										'rounded-md p-1.5 transition-colors',
										viewMode === option.mode
											? 'bg-primary text-primary-foreground'
											: 'text-muted-foreground hover:text-foreground'
									)}
								>
									<option.icon className="size-4" aria-hidden />
								</button>
							))}
						</div>
						<Button onClick={() => onAddPartnerOpenChange(true)}>
							<Plus aria-hidden />
							Add partner
						</Button>
					</>
				}
			/>

			<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
					{filters.map(item => {
						const isActive = item.id === activeFilter

						return (
							<button
								key={item.id}
								type="button"
								aria-pressed={isActive}
								onClick={() => onFilterChange(item.id)}
								className={cn(
									'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
									isActive
										? 'border-primary bg-primary text-primary-foreground'
										: 'bg-card text-muted-foreground hover:text-foreground'
								)}
							>
								{item.label}{' '}
								<span className="font-mono opacity-80">
									{filterCounts[item.id]}
								</span>
							</button>
						)
					})}
				</div>

				<div className="relative w-full sm:w-64">
					<Search
						className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
						aria-hidden
					/>
					<Input
						value={search}
						onChange={event => onSearchChange(event.target.value)}
						placeholder="Search name or ref"
						aria-label="Search partners"
						className="bg-card pl-8"
					/>
				</div>
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{Array.from({ length: 6 }, (_, index) => (
						<Skeleton key={index} className="h-14 rounded-xl" />
					))}
				</div>
			) : rows.length === 0 ? (
				<div className="rounded-xl border bg-card">
					<EmptyState>No partners match these filters.</EmptyState>
				</div>
			) : viewMode === 'table' ? (
				<PartnersTable
					rows={rows}
					columns={columns}
					sortKey={sortKey}
					sortDirection={sortDirection}
					thresholds={thresholds}
					onSortChange={onSortChange}
					onDeleteClick={onDeleteClick}
				/>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{rows.map(row => (
						<PartnerCard
							key={row.ref}
							row={row}
							thresholds={thresholds}
							onDeleteClick={onDeleteClick}
						/>
					))}
				</div>
			)}

			<AddPartnerSheet
				open={isAddPartnerOpen}
				partner={newPartner}
				errors={newPartnerErrors}
				isSaving={isSaving}
				onOpenChange={onAddPartnerOpenChange}
				onFieldChange={onNewPartnerFieldChange}
				onPropertyChange={onNewPartnerPropertyChange}
				onSubmit={onCreatePartnerSubmit}
			/>

			<ConfirmDialog
				open={deletingPartnerName !== null}
				title={`Delete ${deletingPartnerName ?? 'partner'}?`}
				description="This removes the partner and all of its voucher configuration. This cannot be undone."
				confirmLabel="Delete partner"
				onOpenChange={onDeleteOpenChange}
				onConfirm={onConfirmDelete}
			/>
		</>
	)
}

export default Partners
