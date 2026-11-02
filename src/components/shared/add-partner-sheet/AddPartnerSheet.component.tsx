import type React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import type { CreatePartnerPayload, PartnerProperties } from '@/redux/types/Partner.type'
import PartnerSettingsForm from '../partner-settings-form/PartnerSettingsForm.component'
import FormField from '../form-field/FormField.component'

export type AddPartnerErrors = Partial<Record<keyof CreatePartnerPayload, string>>

type AddPartnerSheetProps = {
	open: boolean
	partner: CreatePartnerPayload
	errors: AddPartnerErrors
	isSaving: boolean
	onOpenChange: (open: boolean) => void
	onFieldChange: (key: 'ref' | 'name' | 'currency' | 'ussd' | 'terms_url', value: string) => void
	onPropertyChange: (key: keyof PartnerProperties, value: boolean) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function AddPartnerSheet({
	open,
	partner,
	errors,
	isSaving,
	onOpenChange,
	onFieldChange,
	onPropertyChange,
	onSubmit,
}: AddPartnerSheetProps) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="w-full gap-0 sm:max-w-md">
				<form onSubmit={onSubmit} className="flex h-full flex-col">
					<SheetHeader className="p-5 pb-3">
						<SheetTitle className="text-lg font-semibold">Add partner</SheetTitle>
						<SheetDescription>Create a partner and its configuration.</SheetDescription>
					</SheetHeader>

					<div className="flex-1 space-y-4 overflow-y-auto px-5 pb-5">
						<FormField
							id="new-partner-ref"
							label="Ref (slug)"
							required
							error={errors.ref}
						>
							<Input
								id="new-partner-ref"
								placeholder="e.g. game-stores"
								value={partner.ref}
								onChange={event => onFieldChange('ref', event.target.value)}
								aria-invalid={Boolean(errors.ref)}
							/>
						</FormField>

						<FormField id="new-partner-name" label="Name" required error={errors.name}>
							<Input
								id="new-partner-name"
								placeholder="e.g. Game"
								value={partner.name}
								onChange={event => onFieldChange('name', event.target.value)}
								aria-invalid={Boolean(errors.name)}
							/>
						</FormField>

						<FormField
							id="new-partner-currency"
							label="Currency"
							required
							error={errors.currency}
						>
							<Input
								id="new-partner-currency"
								value={partner.currency}
								maxLength={3}
								onChange={event =>
									onFieldChange('currency', event.target.value.toUpperCase())
								}
								aria-invalid={Boolean(errors.currency)}
							/>
						</FormField>

						<p className="pt-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
							Properties
						</p>

						<PartnerSettingsForm
							idPrefix="new-partner"
							settings={partner}
							errors={{ ussd: errors.ussd, terms_url: errors.terms_url }}
							onPropertyChange={onPropertyChange}
							onFieldChange={onFieldChange}
						/>
					</div>

					<SheetFooter className="flex-row justify-end border-t p-4">
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={isSaving}>
							{isSaving ? 'Creating…' : 'Create partner'}
						</Button>
					</SheetFooter>
				</form>
			</SheetContent>
		</Sheet>
	)
}

export default AddPartnerSheet
