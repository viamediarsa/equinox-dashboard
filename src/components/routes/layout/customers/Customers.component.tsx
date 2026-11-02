import type React from 'react'
import { Gift, MessageSquare, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import PartnerSelect from '@/components/shared/partner-select/PartnerSelect.component'
import Panel from '@/components/shared/panel/Panel.component'
import ListToolbar, {
	type ListToolbarOption,
} from '@/components/shared/list-toolbar/ListToolbar.component'
import type { ListFilter } from '@/hooks/useListFilter'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import FormField from '@/components/shared/form-field/FormField.component'
import {
	STATUS_TONES,
	formatMsisdn,
	formatRewardDate,
	type AwardableVoucher,
} from '@/containers/routes/layout/customers/Customers.helper'
import type { CustomerReward } from '@/redux/types/Customer.type'
import type { Partner } from '@/redux/types/Partner.type'

type CustomersProps = {
	partners: Partner[]
	partnerRef: string | null
	partnerName: string
	msisdnInput: string
	inputError: string | null
	searchedMsisdn: string | null
	rewards: CustomerReward[] | null
	rewardList: ListFilter<CustomerReward>
	rewardStatusOptions: ListToolbarOption[]
	isLoading: boolean
	isAwarding: boolean
	awardDialog: {
		open: boolean
		msisdn: string
		vouchers: AwardableVoucher[]
		selectedRef: string | null
	}
	detail: { title: string; rows: { label: string; value: string }[] } | null
	onPartnerChange: (partnerRef: string) => void
	onMsisdnChange: (value: string) => void
	onSearchSubmit: (event: React.FormEvent<HTMLFormElement>) => void
	onAwardClick: () => void
	onClearClick: () => void
	onResendClick: (rewardRef: string) => void
	onRewardClick: (rewardRef: string) => void
	onDetailOpenChange: (open: boolean) => void
	onAwardOpenChange: (open: boolean) => void
	onVoucherSelect: (voucherRef: string) => void
	onConfirmAward: () => void
}

function Customers({
	partners,
	partnerRef,
	partnerName,
	msisdnInput,
	inputError,
	searchedMsisdn,
	rewards,
	rewardList,
	rewardStatusOptions,
	isLoading,
	isAwarding,
	awardDialog,
	detail,
	onPartnerChange,
	onMsisdnChange,
	onSearchSubmit,
	onAwardClick,
	onClearClick,
	onResendClick,
	onRewardClick,
	onDetailOpenChange,
	onAwardOpenChange,
	onVoucherSelect,
	onConfirmAward,
}: CustomersProps) {
	return (
		<>
			<PageHeader
				title="MSISDN lookup"
				subtitle="Find a subscriber's rewards, resend claim SMSes or award a reward"
				actions={
					<PartnerSelect
						partners={partners}
						value={partnerRef}
						onChange={onPartnerChange}
					/>
				}
			/>

			<Panel>
				<form
					onSubmit={onSearchSubmit}
					className="flex flex-wrap items-end gap-3"
					noValidate
				>
					<div className="w-full sm:w-72">
						<FormField
							id="msisdn"
							label="Mobile number (MSISDN)"
							error={inputError ?? undefined}
						>
							<Input
								id="msisdn"
								type="tel"
								inputMode="tel"
								autoComplete="off"
								placeholder="e.g. 082 123 4567"
								value={msisdnInput}
								onChange={event => onMsisdnChange(event.target.value)}
								aria-invalid={Boolean(inputError)}
							/>
						</FormField>
					</div>
					<div className={cn('flex flex-wrap gap-2', inputError && 'sm:mb-5')}>
						<Button type="submit" disabled={!partnerRef || isLoading}>
							<Search aria-hidden />
							Search
						</Button>
						<Button
							type="button"
							variant="outline"
							disabled={!partnerRef}
							onClick={onAwardClick}
						>
							<Gift aria-hidden />
							Award
						</Button>
						<Button type="button" variant="ghost" onClick={onClearClick}>
							<X aria-hidden />
							Clear
						</Button>
					</div>
				</form>
			</Panel>

			<Panel
				className="mt-4"
				title={searchedMsisdn ? `Rewards for ${formatMsisdn(searchedMsisdn)}` : 'Rewards'}
				description={partnerName ? `Partner: ${partnerName}` : undefined}
				isScrollable
				toolbar={
					!isLoading &&
					rewardList.total > 0 && (
						<ListToolbar
							search={rewardList.search}
							searchPlaceholder="Search reward, voucher ref or group"
							shownCount={rewardList.items.length}
							totalCount={rewardList.total}
							filter={rewardList.filter}
							filterLabel="Filter by status"
							filterOptions={rewardStatusOptions}
							onSearchChange={rewardList.setSearch}
							onFilterChange={rewardList.setFilter}
						/>
					)
				}
			>
				{isLoading ? (
					<div className="space-y-2">
						{Array.from({ length: 3 }, (_, index) => (
							<Skeleton key={index} className="h-10" />
						))}
					</div>
				) : rewards === null ? (
					<EmptyState>Enter a mobile number and search to see its rewards.</EmptyState>
				) : rewards.length === 0 ? (
					<EmptyState>
						No rewards found
						{searchedMsisdn ? ` for ${formatMsisdn(searchedMsisdn)}` : ''}.
					</EmptyState>
				) : rewardList.items.length === 0 ? (
					<EmptyState>No rewards match.</EmptyState>
				) : (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Reference</TableHead>
								<TableHead>Awarded</TableHead>
								<TableHead>Claimed</TableHead>
								<TableHead>Redeemed</TableHead>
								<TableHead>
									<span className="sr-only">Action</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{rewardList.items.map(reward => (
								<TableRow
									key={reward.ref}
									className="cursor-pointer"
									onClick={() => onRewardClick(reward.ref)}
								>
									<TableCell className="font-semibold">
										{reward.properties.description}
									</TableCell>
									<TableCell>
										<span
											className={cn(
												'rounded-full border px-2 py-0.5 text-[11px] font-semibold',
												STATUS_TONES[reward.status]
											)}
										>
											{reward.status}
										</span>
									</TableCell>
									<TableCell className="font-mono text-xs">
										{reward.voucher_ref}
									</TableCell>
									<TableCell className="font-mono text-xs">
										{formatRewardDate(reward.awarded_at)}
									</TableCell>
									<TableCell className="font-mono text-xs">
										{formatRewardDate(reward.claimed_at)}
									</TableCell>
									<TableCell className="font-mono text-xs">
										{formatRewardDate(reward.redeemed_at)}
									</TableCell>
									<TableCell className="text-right">
										{reward.status === 'PROVISIONED' && (
											<Button
												size="sm"
												variant="outline"
												onClick={event => {
													event.stopPropagation()
													onResendClick(reward.ref)
												}}
											>
												<MessageSquare aria-hidden />
												Resend SMS
											</Button>
										)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</Panel>

			<Dialog open={detail !== null} onOpenChange={onDetailOpenChange}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{detail?.title}</DialogTitle>
						<DialogDescription>Reward type information</DialogDescription>
					</DialogHeader>
					<dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
						{detail?.rows.map(row => (
							<div key={row.label}>
								<dt className="text-[11px] text-muted-foreground">{row.label}</dt>
								<dd className="font-mono text-sm break-all">{row.value || '—'}</dd>
							</div>
						))}
					</dl>
				</DialogContent>
			</Dialog>

			<Dialog open={awardDialog.open} onOpenChange={onAwardOpenChange}>
				<DialogContent className="sm:max-w-2xl">
					<DialogHeader>
						<DialogTitle>
							Award a reward to {formatMsisdn(awardDialog.msisdn)}
						</DialogTitle>
						<DialogDescription>
							Active {partnerName} rewards with stock. Sent through the support portal
							channel.
						</DialogDescription>
					</DialogHeader>

					{awardDialog.vouchers.length === 0 ? (
						<EmptyState>No available reward types for this partner.</EmptyState>
					) : (
						<div className="grid max-h-[55vh] gap-3 overflow-y-auto sm:grid-cols-2">
							{awardDialog.vouchers.map(voucher => {
								const isSelected = voucher.ref === awardDialog.selectedRef

								return (
									<button
										key={voucher.ref}
										type="button"
										aria-pressed={isSelected}
										onClick={() => onVoucherSelect(voucher.ref)}
										className={cn(
											'rounded-lg border p-3 text-left transition-colors hover:bg-muted/50',
											isSelected &&
												'border-primary bg-accent ring-2 ring-primary/30'
										)}
									>
										<div className="flex items-start justify-between gap-2">
											<span className="font-semibold">{voucher.name}</span>
											<span className="shrink-0 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] text-primary-foreground">
												{voucher.available.toLocaleString('en-US')}{' '}
												available
											</span>
										</div>
										<p className="mt-1 font-mono text-[11px] text-muted-foreground">
											{voucher.ref}
										</p>
										<p className="text-xs text-muted-foreground">
											{voucher.category} · {voucher.group}
										</p>
										<p className="text-xs text-muted-foreground">
											{voucher.validUntil}
										</p>
									</button>
								)
							})}
						</div>
					)}

					<DialogFooter>
						<Button variant="outline" onClick={() => onAwardOpenChange(false)}>
							Cancel
						</Button>
						<Button
							disabled={!awardDialog.selectedRef || isAwarding}
							onClick={onConfirmAward}
						>
							<Gift aria-hidden />
							{isAwarding ? 'Awarding…' : 'Award reward'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	)
}

export default Customers
