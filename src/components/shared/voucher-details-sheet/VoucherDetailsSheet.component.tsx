import type React from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import type { Allocation, Voucher } from '@/redux/types/Partner.type'
import { Utils } from '@/utils/Utils'
import EmptyState from '../empty-state/EmptyState.component'
import FormField from '../form-field/FormField.component'

export type AllocationForm = {
	start_at: string
	end_at: string
	available: string
	is_unlimited: boolean
}

type VoucherDetailsSheetProps = {
	voucher: Voucher | null
	currency: string
	campaignName: string
	isAllocationFormOpen: boolean
	allocationForm: AllocationForm
	allocationError: string | null
	isSaving: boolean
	onOpenChange: (open: boolean) => void
	onAllocationFormToggle: () => void
	onAllocationFieldChange: <K extends keyof AllocationForm>(
		key: K,
		value: AllocationForm[K]
	) => void
	onAllocationSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

const allocationStats = (allocation: Allocation) => [
	{
		label: 'Available',
		value:
			allocation.available === null
				? 'Unlimited'
				: Utils.formatFullNumber(allocation.available),
	},
	{ label: 'Stock', value: Utils.formatFullNumber(allocation.stock) },
	{ label: 'Awarded', value: Utils.formatFullNumber(allocation.awarded) },
	{ label: 'Claimed', value: Utils.formatFullNumber(allocation.claimed) },
	{ label: 'Attempts', value: Utils.formatFullNumber(allocation.attempts) },
	{
		label: 'Success',
		value: Utils.formatPercent(Utils.ratio(allocation.claimed, allocation.attempts)),
	},
	{
		label: 'Conversion',
		value: Utils.formatPercent(Utils.ratio(allocation.claimed, allocation.awarded)),
	},
	{ label: 'Redeemed', value: Utils.formatFullNumber(allocation.redeemed) },
	{ label: 'Expired', value: Utils.formatFullNumber(allocation.expired) },
	{ label: 'Live', value: Utils.formatFullNumber(allocation.live) },
]

function VoucherDetailsSheet({
	voucher,
	currency,
	campaignName,
	isAllocationFormOpen,
	allocationForm,
	allocationError,
	isSaving,
	onOpenChange,
	onAllocationFormToggle,
	onAllocationFieldChange,
	onAllocationSubmit,
}: VoucherDetailsSheetProps) {
	const config = voucher
		? [
				{ label: 'Ref', value: voucher.ref },
				{
					label: 'Kind',
					value: voucher.kind === 'bundle' ? 'Bundle / other' : 'Lifestyle voucher',
				},
				{ label: 'Campaign', value: campaignName },
				{
					label: 'Market value',
					value: Utils.formatCurrency(voucher.market_value, currency),
				},
				{ label: 'User cost', value: Utils.formatCurrency(voucher.user_cost, currency) },
				{
					label: 'Partner cost',
					value: Utils.formatCurrency(voucher.partner_cost, currency),
				},
				{
					label: 'Validity',
					value: Utils.formatValidity(voucher.validity, voucher.validity_unit),
				},
				{
					label: 'Claimable for',
					value:
						voucher.claimable_hours > 0
							? Utils.formatHours(voucher.claimable_hours)
							: 'Not set',
				},
				{ label: 'Value unit', value: currency },
			]
		: []

	return (
		<Sheet open={voucher !== null} onOpenChange={onOpenChange}>
			<SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
				<SheetHeader className="p-5 pb-3">
					<SheetTitle className="text-lg font-semibold">{voucher?.name}</SheetTitle>
					<SheetDescription>
						Voucher configuration and stock allocations.
					</SheetDescription>
				</SheetHeader>

				<div className="space-y-5 px-5 pb-6">
					<dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-muted/60 p-3 sm:grid-cols-3">
						{config.map(item => (
							<div key={item.label}>
								<dt className="text-[11px] text-muted-foreground">{item.label}</dt>
								<dd className="font-mono text-sm font-medium wrap-anywhere">
									{item.value}
								</dd>
							</div>
						))}
					</dl>

					<div className="flex items-center justify-between">
						<h3 className="text-sm font-semibold">
							Allocations · {voucher?.allocations.length ?? 0}
						</h3>
						<Button
							size="sm"
							variant={isAllocationFormOpen ? 'outline' : 'default'}
							onClick={onAllocationFormToggle}
						>
							{isAllocationFormOpen ? (
								'Cancel'
							) : (
								<>
									<Plus aria-hidden />
									Allocation
								</>
							)}
						</Button>
					</div>

					{isAllocationFormOpen && (
						<form
							onSubmit={onAllocationSubmit}
							className="space-y-3 rounded-lg border p-3"
						>
							<div className="grid gap-3 sm:grid-cols-2">
								<FormField id="allocation-start" label="Start date" required>
									<Input
										id="allocation-start"
										type="date"
										value={allocationForm.start_at}
										onChange={event =>
											onAllocationFieldChange('start_at', event.target.value)
										}
									/>
								</FormField>
								<FormField id="allocation-end" label="End date" required>
									<Input
										id="allocation-end"
										type="date"
										value={allocationForm.end_at}
										onChange={event =>
											onAllocationFieldChange('end_at', event.target.value)
										}
									/>
								</FormField>
							</div>
							<div className="grid items-end gap-3 sm:grid-cols-2">
								<FormField id="allocation-available" label="Available" required>
									<Input
										id="allocation-available"
										type="number"
										min={1}
										inputMode="numeric"
										disabled={allocationForm.is_unlimited}
										value={allocationForm.available}
										onChange={event =>
											onAllocationFieldChange('available', event.target.value)
										}
									/>
								</FormField>
								<div className="flex h-9 items-center gap-2">
									<Switch
										id="allocation-unlimited"
										checked={allocationForm.is_unlimited}
										onCheckedChange={checked =>
											onAllocationFieldChange('is_unlimited', checked)
										}
									/>
									<Label htmlFor="allocation-unlimited">Unlimited</Label>
								</div>
							</div>
							{allocationError && (
								<p className="text-xs text-critical" role="alert">
									{allocationError}
								</p>
							)}
							<div className="flex justify-end">
								<Button type="submit" size="sm" disabled={isSaving}>
									Create allocation
								</Button>
							</div>
						</form>
					)}

					{voucher && voucher.allocations.length === 0 ? (
						<div className="rounded-lg border">
							<EmptyState>No allocations yet.</EmptyState>
						</div>
					) : (
						<ul className="space-y-3">
							{voucher?.allocations.map(allocation => (
								<li key={allocation.ref} className="rounded-lg border p-3">
									<div className="flex flex-wrap items-baseline justify-between gap-2">
										<span className="font-mono text-xs font-semibold">
											{allocation.ref}
										</span>
										<span className="text-xs text-muted-foreground">
											{Utils.formatDate(allocation.start_at)} –{' '}
											{Utils.formatDate(allocation.end_at)} ·{' '}
											{allocation.strategy}
										</span>
									</div>
									<dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2 sm:grid-cols-5">
										{allocationStats(allocation).map(stat => (
											<div key={stat.label}>
												<dt className="text-[11px] text-muted-foreground">
													{stat.label}
												</dt>
												<dd className="font-mono text-xs font-medium">
													{stat.value}
												</dd>
											</div>
										))}
									</dl>
								</li>
							))}
						</ul>
					)}
				</div>
			</SheetContent>
		</Sheet>
	)
}

export default VoucherDetailsSheet
