import type React from 'react'
import { Fragment } from 'react'
import {
	ChevronDown,
	ChevronsDownUp,
	ChevronsUpDown,
	FileDown,
	FileSpreadsheet,
	Loader2,
	Plus,
} from 'lucide-react'
import ListToolbar, {
	type ListToolbarOption,
} from '@/components/shared/list-toolbar/ListToolbar.component'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import CreateVoucherDialog from '@/components/shared/create-voucher-dialog/CreateVoucherDialog.component'
import VoucherDetailsSheet from '@/components/shared/voucher-details-sheet/VoucherDetailsSheet.component'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import StatusBadge from '@/components/shared/status-badge/StatusBadge.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import VoucherDatesDialog from '@/components/shared/voucher-dates-dialog/VoucherDatesDialog.component'
import VoucherStockDialog from '@/components/shared/voucher-stock-dialog/VoucherStockDialog.component'
import type { VoucherGroupView } from '@/containers/routes/layout/partner/vouchers/PartnerVouchers.helper'
import type { Thresholds } from '@/redux/types/Settings.type'
import VoucherRow from './VoucherRow.component'

type PartnerVouchersProps = {
	groups: VoucherGroupView[]
	hasGroups: boolean
	thresholds: Thresholds
	isHidingEmptyGroups: boolean
	isDownloadingReport: boolean
	expandedGroupIds: string[]
	search: string
	healthFilter: string
	healthOptions: ListToolbarOption[]
	shownVoucherCount: number
	totalVoucherCount: number
	expiringVoucherName: string | null
	datesDialog: {
		open: boolean
		voucherName: string
		startDate: string
		endDate: string
		error: string | null
	}
	stockDialog: {
		open: boolean
		voucherName: string
		currentStock: string
		amount: string
		error: string | null
	}
	createDialog: React.ComponentProps<typeof CreateVoucherDialog>
	detailsSheet: React.ComponentProps<typeof VoucherDetailsSheet>
	onHideEmptyGroupsChange: (value: boolean) => void
	onGroupToggle: (groupId: string) => void
	onExpandAllChange: (isExpanded: boolean) => void
	onSearchChange: (value: string) => void
	onHealthFilterChange: (value: string) => void
	onCreateClick: () => void
	onExportClick: () => void
	onStockReportClick: () => void
	onDetailsClick: (voucherRef: string) => void
	onExpireClick: (voucherRef: string) => void
	onExpireOpenChange: (open: boolean) => void
	onConfirmExpire: () => void
	onDatesClick: (voucherRef: string) => void
	onDatesOpenChange: (open: boolean) => void
	onStartDateChange: (value: string) => void
	onEndDateChange: (value: string) => void
	onDatesSubmit: (event: React.FormEvent<HTMLFormElement>) => void
	onStockClick: (voucherRef: string) => void
	onStockOpenChange: (open: boolean) => void
	onStockAmountChange: (value: string) => void
	onStockSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function PartnerVouchers({
	groups,
	hasGroups,
	thresholds,
	isHidingEmptyGroups,
	isDownloadingReport,
	expandedGroupIds,
	search,
	healthFilter,
	healthOptions,
	shownVoucherCount,
	totalVoucherCount,
	expiringVoucherName,
	datesDialog,
	stockDialog,
	createDialog,
	detailsSheet,
	onHideEmptyGroupsChange,
	onGroupToggle,
	onExpandAllChange,
	onSearchChange,
	onHealthFilterChange,
	onCreateClick,
	onExportClick,
	onStockReportClick,
	onDetailsClick,
	onExpireClick,
	onExpireOpenChange,
	onConfirmExpire,
	onDatesClick,
	onDatesOpenChange,
	onStartDateChange,
	onEndDateChange,
	onDatesSubmit,
	onStockClick,
	onStockOpenChange,
	onStockAmountChange,
	onStockSubmit,
}: PartnerVouchersProps) {
	if (!hasGroups) {
		return (
			<div className="rounded-xl border bg-card">
				<EmptyState>
					This partner has no type groups yet, so vouchers can't be created. Type groups
					are set up on the rewards platform.
				</EmptyState>
			</div>
		)
	}

	return (
		<>
			<div className="space-y-2">
				<ListToolbar
					search={search}
					searchPlaceholder="Search vouchers, refs or groups"
					shownCount={shownVoucherCount}
					totalCount={totalVoucherCount}
					filter={healthFilter}
					filterLabel="Filter by health"
					filterOptions={healthOptions}
					onSearchChange={onSearchChange}
					onFilterChange={onHealthFilterChange}
				/>
				<div className="flex flex-wrap items-center gap-2">
					<Switch
						id="hide-empty-groups"
						checked={isHidingEmptyGroups}
						onCheckedChange={onHideEmptyGroupsChange}
					/>
					<Label htmlFor="hide-empty-groups" className="text-sm">
						Hide empty groups
					</Label>
					<Button variant="ghost" size="sm" onClick={() => onExpandAllChange(true)}>
						<ChevronsUpDown aria-hidden />
						Expand all
					</Button>
					<Button variant="ghost" size="sm" onClick={() => onExpandAllChange(false)}>
						<ChevronsDownUp aria-hidden />
						Collapse all
					</Button>
					<div className="ml-auto flex flex-wrap gap-2">
						<Button variant="outline" size="sm" onClick={onExportClick}>
							<FileDown aria-hidden />
							Export CSV
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={onStockReportClick}
							disabled={isDownloadingReport}
						>
							{isDownloadingReport ? (
								<Loader2 className="animate-spin" aria-hidden />
							) : (
								<FileSpreadsheet aria-hidden />
							)}
							Stock report
						</Button>
						<Button size="sm" onClick={onCreateClick}>
							<Plus aria-hidden />
							Create voucher
						</Button>
					</div>
				</div>
			</div>

			<div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
				{groups.length === 0 && (
					<div className="rounded-xl border bg-card">
						<EmptyState>No vouchers match.</EmptyState>
					</div>
				)}

				{groups.map((group, index) => {
					const isCollapsed = !expandedGroupIds.includes(group.id)
					const showCategory =
						index === 0 || groups[index - 1].category !== group.category

					return (
						<Fragment key={group.id}>
							{showCategory && (
								<p className="pt-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
									{group.category}
									{group.isExcludedFromConversion &&
										' · Excluded from conversion'}
								</p>
							)}

							<section className="overflow-hidden rounded-xl border bg-card">
								<button
									type="button"
									onClick={() => onGroupToggle(group.id)}
									aria-expanded={!isCollapsed}
									className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50"
								>
									<ChevronDown
										className={cn(
											'size-4 text-muted-foreground transition-transform',
											isCollapsed && '-rotate-90'
										)}
										aria-hidden
									/>
									<span className="font-semibold">{group.name}</span>
									<span className="flex-1 text-xs text-muted-foreground">
										{group.vouchers.length} types
									</span>
									<StatusBadge status={group.health} />
								</button>

								{!isCollapsed && (
									<div className="divide-y border-t">
										{group.vouchers.map(voucher => (
											<VoucherRow
												key={voucher.ref}
												voucher={voucher}
												thresholds={thresholds}
												onDetailsClick={onDetailsClick}
												onExpireClick={onExpireClick}
												onDatesClick={onDatesClick}
												onStockClick={onStockClick}
											/>
										))}
									</div>
								)}
							</section>
						</Fragment>
					)
				})}
			</div>

			<ConfirmDialog
				open={expiringVoucherName !== null}
				title={`Expire ${expiringVoucherName ?? 'voucher'}?`}
				description="The voucher stops being awarded immediately. Already-claimed vouchers stay valid until they expire."
				confirmLabel="Expire voucher"
				onOpenChange={onExpireOpenChange}
				onConfirm={onConfirmExpire}
			/>

			<VoucherDatesDialog
				{...datesDialog}
				onOpenChange={onDatesOpenChange}
				onStartDateChange={onStartDateChange}
				onEndDateChange={onEndDateChange}
				onSubmit={onDatesSubmit}
			/>

			<VoucherStockDialog
				{...stockDialog}
				onOpenChange={onStockOpenChange}
				onAmountChange={onStockAmountChange}
				onSubmit={onStockSubmit}
			/>

			<CreateVoucherDialog {...createDialog} />

			<VoucherDetailsSheet {...detailsSheet} />
		</>
	)
}

export default PartnerVouchers
