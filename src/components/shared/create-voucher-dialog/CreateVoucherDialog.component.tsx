import type React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import type { ValidityUnit, VoucherKind } from '@/redux/types/Partner.type'
import FormField from '../form-field/FormField.component'
import SearchableSelect from '../searchable-select/SearchableSelect.component'

export type VoucherForm = {
	group_id: string
	name: string
	kind: VoucherKind
	campaign_ref: string
	market_value: string
	user_cost: string
	partner_cost: string
	validity: string
	validity_unit: ValidityUnit
	claimable_hours: string
}

export type VoucherFormErrors = Partial<Record<keyof VoucherForm, string>>

type Option = { value: string; label: string }

type CreateVoucherDialogProps = {
	open: boolean
	currency: string
	form: VoucherForm
	errors: VoucherFormErrors
	groupOptions: Option[]
	campaignOptions: Option[]
	isSaving: boolean
	onOpenChange: (open: boolean) => void
	onFieldChange: <K extends keyof VoucherForm>(key: K, value: VoucherForm[K]) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

const VALIDITY_UNIT_OPTIONS: { value: ValidityUnit; label: string }[] = [
	{ value: 'day', label: 'Day' },
	{ value: 'week', label: 'Week' },
	{ value: 'month', label: 'Month' },
	{ value: 'year', label: 'Year' },
]

const KIND_OPTIONS: { value: VoucherKind; label: string }[] = [
	{ value: 'voucher', label: 'Lifestyle voucher' },
	{ value: 'bundle', label: 'Bundle / other reward' },
]

function CreateVoucherDialog({
	open,
	currency,
	form,
	errors,
	groupOptions,
	campaignOptions,
	isSaving,
	onOpenChange,
	onFieldChange,
	onSubmit,
}: CreateVoucherDialogProps) {
	const numberField = (
		key: 'market_value' | 'user_cost' | 'partner_cost' | 'validity' | 'claimable_hours',
		label: string
	) => (
		<FormField id={`voucher-${key}`} label={label} required error={errors[key]}>
			<Input
				id={`voucher-${key}`}
				type="number"
				min={0}
				step={key === 'validity' || key === 'claimable_hours' ? 1 : 0.01}
				inputMode="decimal"
				value={form[key]}
				onChange={event => onFieldChange(key, event.target.value)}
				aria-invalid={Boolean(errors[key])}
			/>
		</FormField>
	)

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-2xl">
				<form onSubmit={onSubmit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Create voucher</DialogTitle>
						<DialogDescription>
							Adds a new voucher type. Add an allocation afterwards to give it stock.
						</DialogDescription>
					</DialogHeader>

					<div className="grid gap-4 sm:grid-cols-2">
						<FormField
							id="voucher-group"
							label="Type group"
							required
							error={errors.group_id}
						>
							<SearchableSelect
								id="voucher-group"
								className="w-full"
								value={form.group_id}
								options={groupOptions}
								placeholder="Select a type group"
								searchPlaceholder="Search type groups"
								onValueChange={value => onFieldChange('group_id', value)}
							/>
						</FormField>

						<FormField
							id="voucher-campaign"
							label="Campaign"
							required
							error={errors.campaign_ref}
						>
							<SearchableSelect
								id="voucher-campaign"
								className="w-full"
								value={form.campaign_ref}
								options={campaignOptions}
								placeholder="Select a campaign"
								searchPlaceholder="Search campaigns"
								onValueChange={value => onFieldChange('campaign_ref', value)}
							/>
						</FormField>

						<FormField id="voucher-name" label="Name" required error={errors.name}>
							<Input
								id="voucher-name"
								placeholder="e.g. Checkers R100"
								value={form.name}
								onChange={event => onFieldChange('name', event.target.value)}
								aria-invalid={Boolean(errors.name)}
							/>
						</FormField>

						<FormField id="voucher-kind" label="Reward kind" required>
							<SearchableSelect
								id="voucher-kind"
								className="w-full"
								value={form.kind}
								options={KIND_OPTIONS}
								onValueChange={value => onFieldChange('kind', value as VoucherKind)}
							/>
						</FormField>
					</div>

					<div className="grid gap-4 sm:grid-cols-3">
						{numberField('market_value', `Market value (${currency})`)}
						{numberField('user_cost', `User cost (${currency})`)}
						{numberField('partner_cost', `Partner cost (${currency})`)}
					</div>

					<div className="grid gap-4 sm:grid-cols-3">
						{numberField('validity', 'Validity')}
						<FormField id="voucher-validity-unit" label="Validity unit" required>
							<SearchableSelect
								id="voucher-validity-unit"
								className="w-full"
								value={form.validity_unit}
								options={VALIDITY_UNIT_OPTIONS}
								onValueChange={value =>
									onFieldChange('validity_unit', value as ValidityUnit)
								}
							/>
						</FormField>
						{numberField('claimable_hours', 'Claimable hours')}
					</div>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={isSaving}>
							{isSaving ? 'Creating…' : 'Create voucher'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default CreateVoucherDialog
