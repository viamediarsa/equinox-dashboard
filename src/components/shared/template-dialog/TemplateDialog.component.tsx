import type React from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'
import type { TemplateType } from '@/redux/types/Partner.type'
import { TEMPLATE_PLACEHOLDERS, TEMPLATE_TYPES, describePreview } from '@/utils/Templates'
import FormField from '../form-field/FormField.component'

type TemplateDialogProps = {
	open: boolean
	mode: 'create' | 'edit'
	partnerName: string
	type: TemplateType
	value: string
	ussd: string
	error: string | null
	isSaving: boolean
	onOpenChange: (open: boolean) => void
	onTypeChange: (type: TemplateType) => void
	onValueChange: (value: string) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function TemplateDialog({
	open,
	mode,
	partnerName,
	type,
	value,
	ussd,
	error,
	isSaving,
	onOpenChange,
	onTypeChange,
	onValueChange,
	onSubmit,
}: TemplateDialogProps) {
	const { preview, meta } = describePreview(value, ussd)

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<form onSubmit={onSubmit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>
							{mode === 'create' ? 'Create template' : 'Edit template'}
						</DialogTitle>
						<DialogDescription>SMS template for {partnerName}.</DialogDescription>
					</DialogHeader>

					<FormField id="template-type" label="Type" required>
						<SearchableSelect
							id="template-type"
							className="w-full"
							value={type}
							options={TEMPLATE_TYPES.map(option => ({
								value: option,
								label: option,
							}))}
							searchPlaceholder="Search types"
							onValueChange={next => onTypeChange(next as TemplateType)}
						/>
					</FormField>

					<FormField
						id="template-value"
						label="Message"
						required
						hint={`Placeholders: ${TEMPLATE_PLACEHOLDERS.join(' ')}`}
						error={error ?? undefined}
					>
						<Textarea
							id="template-value"
							rows={4}
							value={value}
							onChange={event => onValueChange(event.target.value)}
							placeholder={`Congrats! ${partnerName} has awarded you a {{TYPE}} reward.`}
							className="font-mono text-xs"
							aria-invalid={Boolean(error)}
						/>
					</FormField>

					<div className="rounded-md bg-muted/60 px-3 py-2">
						<p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
							SMS preview
						</p>
						<p className="mt-1 text-sm">{preview || '—'}</p>
						<p className="mt-1 font-mono text-[11px] text-muted-foreground">{meta}</p>
					</div>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={isSaving}>
							{mode === 'create' ? 'Create template' : 'Save changes'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default TemplateDialog
