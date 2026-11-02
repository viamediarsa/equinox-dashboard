import type React from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import PartnerSelect from '@/components/shared/partner-select/PartnerSelect.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import TablePagination from '@/components/shared/table-pagination/TablePagination.component'
import {
	formatCampaignPeriod,
	type CampaignForm,
	type CampaignFormErrors,
} from '@/containers/routes/layout/campaigns/Campaigns.helper'
import type { Campaign } from '@/redux/types/Campaign.type'
import type { Partner } from '@/redux/types/Partner.type'
import CampaignDialog from './CampaignDialog.component'

type CampaignsProps = {
	isLoading: boolean
	partners: Partner[]
	partnerRef: string | null
	partnerName: string
	campaigns: Campaign[]
	total: number
	page: number
	pageSize: number
	dialog: {
		open: boolean
		mode: 'create' | 'edit'
		form: CampaignForm
		errors: CampaignFormErrors
		isSaving: boolean
	}
	deletingCampaignName: string | null
	onPartnerChange: (partnerRef: string) => void
	onPageChange: (page: number) => void
	onPageSizeChange: (pageSize: number) => void
	onCreateClick: () => void
	onEditClick: (campaignRef: string) => void
	onDeleteClick: (campaignRef: string) => void
	onDialogOpenChange: (open: boolean) => void
	onFieldChange: (key: keyof CampaignForm, value: string) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
	onDeleteOpenChange: (open: boolean) => void
	onConfirmDelete: () => void
}

function DefaultBadge({ isDefault }: { isDefault: boolean }) {
	return isDefault ? (
		<span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
			Default
		</span>
	) : (
		<span className="text-xs text-muted-foreground">No</span>
	)
}

function Campaigns({
	isLoading,
	partners,
	partnerRef,
	partnerName,
	campaigns,
	total,
	page,
	pageSize,
	dialog,
	deletingCampaignName,
	onPartnerChange,
	onPageChange,
	onPageSizeChange,
	onCreateClick,
	onEditClick,
	onDeleteClick,
	onDialogOpenChange,
	onFieldChange,
	onSubmit,
	onDeleteOpenChange,
	onConfirmDelete,
}: CampaignsProps) {
	const actions = (campaign: Campaign) => (
		<div className="flex justify-end gap-1">
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={`Edit ${campaign.name}`}
				onClick={() => onEditClick(campaign.ref)}
			>
				<Pencil aria-hidden />
			</Button>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={`Delete ${campaign.name}`}
				className="text-critical hover:text-critical"
				onClick={() => onDeleteClick(campaign.ref)}
			>
				<Trash2 aria-hidden />
			</Button>
		</div>
	)

	return (
		<>
			<PageHeader
				title="Campaigns"
				subtitle={
					partnerName ? `${total} campaigns for ${partnerName}` : 'Reward campaigns'
				}
				actions={
					<>
						<PartnerSelect
							partners={partners}
							value={partnerRef}
							onChange={onPartnerChange}
						/>
						<Button onClick={onCreateClick} disabled={!partnerRef}>
							<Plus aria-hidden />
							Create campaign
						</Button>
					</>
				}
			/>

			<div className="overflow-hidden rounded-xl border bg-card">
				{isLoading ? (
					<div className="space-y-2 p-4">
						{Array.from({ length: 4 }, (_, index) => (
							<Skeleton key={index} className="h-10" />
						))}
					</div>
				) : total === 0 ? (
					<EmptyState>No campaigns yet for this partner.</EmptyState>
				) : (
					<>
						<div className="hidden md:block">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Ref</TableHead>
										<TableHead>Name</TableHead>
										<TableHead>Period</TableHead>
										<TableHead>Grand prize</TableHead>
										<TableHead className="text-right">Conversion</TableHead>
										<TableHead>Default</TableHead>
										<TableHead>
											<span className="sr-only">Actions</span>
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{campaigns.map(campaign => (
										<TableRow key={campaign.ref}>
											<TableCell className="font-mono text-xs">
												{campaign.ref}
											</TableCell>
											<TableCell className="font-semibold">
												{campaign.name}
											</TableCell>
											<TableCell className="text-xs text-muted-foreground">
												{formatCampaignPeriod(campaign)}
											</TableCell>
											<TableCell className="text-xs">
												{campaign.properties.grand_prize || '—'}
											</TableCell>
											<TableCell className="text-right font-mono">
												{campaign.conversion}
											</TableCell>
											<TableCell>
												<DefaultBadge isDefault={campaign.is_default} />
											</TableCell>
											<TableCell>{actions(campaign)}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>

						<ul className="divide-y md:hidden">
							{campaigns.map(campaign => (
								<li key={campaign.ref} className="space-y-1.5 p-4 text-sm">
									<div className="flex items-start justify-between gap-2">
										<div>
											<p className="font-semibold">{campaign.name}</p>
											<p className="font-mono text-xs text-muted-foreground">
												{campaign.ref}
											</p>
										</div>
										{actions(campaign)}
									</div>
									<p className="text-xs text-muted-foreground">
										{formatCampaignPeriod(campaign)} · Conversion{' '}
										{campaign.conversion}
									</p>
									<DefaultBadge isDefault={campaign.is_default} />
								</li>
							))}
						</ul>

						<TablePagination
							page={page}
							pageSize={pageSize}
							total={total}
							onPageChange={onPageChange}
							onPageSizeChange={onPageSizeChange}
						/>
					</>
				)}
			</div>

			<CampaignDialog
				{...dialog}
				partnerName={partnerName}
				onOpenChange={onDialogOpenChange}
				onFieldChange={onFieldChange}
				onSubmit={onSubmit}
			/>

			<ConfirmDialog
				open={deletingCampaignName !== null}
				title={`Delete ${deletingCampaignName ?? 'campaign'}?`}
				description="You won't be able to revert this. Vouchers linked to it keep their campaign reference."
				confirmLabel="Delete campaign"
				onOpenChange={onDeleteOpenChange}
				onConfirm={onConfirmDelete}
			/>
		</>
	)
}

export default Campaigns
