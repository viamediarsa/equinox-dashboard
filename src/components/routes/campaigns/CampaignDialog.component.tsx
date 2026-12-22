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
import FormField from '@/components/shared/FormField.component'
import type {
	CampaignForm,
	CampaignFormErrors,
} from '@/containers/routes/campaigns/Campaigns.helper'

type CampaignDialogProps = {
	open: boolean
	mode: 'create' | 'edit'
	partnerName: string
	form: CampaignForm
	errors: CampaignFormErrors
	isSaving: boolean
	// Editing: the grand prize and terms are still loading.
	isLoadingDetails: boolean
	onOpenChange: (open: boolean) => void
	onFieldChange: (key: keyof CampaignForm, value: string) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function CampaignDialog({
	open,
	mode,
	partnerName,
	form,
	errors,
	isSaving,
	isLoadingDetails,
	onOpenChange,
	onFieldChange,
	onSubmit,
}: CampaignDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={onSubmit} className="space-y-4" noValidate>
					<DialogHeader>
						<DialogTitle>
							{mode === 'create' ? 'Create campaign' : 'Edit campaign'}
						</DialogTitle>
						<DialogDescription>Campaign for {partnerName}.</DialogDescription>
					</DialogHeader>

					<FormField id="campaign-name" label="Name" required error={errors.name}>
						<Input
							id="campaign-name"
							placeholder="e.g. Winter Rewards"
							value={form.name}
							onChange={event => onFieldChange('name', event.target.value)}
							aria-invalid={Boolean(errors.name)}
						/>
					</FormField>

					<div className="grid gap-3 sm:grid-cols-2">
						<FormField id="campaign-start" label="Start date" error={errors.start_at}>
							<Input
								id="campaign-start"
								type="date"
								value={form.start_at}
								onChange={event => onFieldChange('start_at', event.target.value)}
							/>
						</FormField>
						<FormField id="campaign-end" label="End date" error={errors.end_at}>
							<Input
								id="campaign-end"
								type="date"
								value={form.end_at}
								onChange={event => onFieldChange('end_at', event.target.value)}
								aria-invalid={Boolean(errors.end_at)}
							/>
						</FormField>
					</div>

					<FormField id="campaign-prize" label="Grand prize">
						<Input
							id="campaign-prize"
							placeholder="e.g. R10,000 gift card"
							value={form.grand_prize}
							onChange={event => onFieldChange('grand_prize', event.target.value)}
						/>
					</FormField>

					<FormField
						id="campaign-terms"
						label="Terms and conditions URL"
						error={errors.terms_url}
					>
						<Input
							id="campaign-terms"
							type="url"
							placeholder="https://example.co.za/terms"
							value={form.terms_url}
							onChange={event => onFieldChange('terms_url', event.target.value)}
							aria-invalid={Boolean(errors.terms_url)}
						/>
					</FormField>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={isSaving || isLoadingDetails}>
							{isLoadingDetails
								? 'Loading campaign…'
								: mode === 'create'
									? 'Create campaign'
									: 'Save changes'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default CampaignDialog
