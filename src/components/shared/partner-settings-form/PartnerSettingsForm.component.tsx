import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { PartnerProperties, PartnerSettings } from '@/redux/types/Partner.type'
import { PROPERTY_OPTIONS, type PartnerSettingsErrors } from './PartnerSettingsForm.helper'
import FormField from '../form-field/FormField.component'

type PartnerSettingsFormProps = {
	idPrefix: string
	settings: PartnerSettings
	errors: PartnerSettingsErrors
	onPropertyChange: (key: keyof PartnerProperties, value: boolean) => void
	onFieldChange: (key: 'ussd' | 'terms_url', value: string) => void
}

function PartnerSettingsForm({
	idPrefix,
	settings,
	errors,
	onPropertyChange,
	onFieldChange,
}: PartnerSettingsFormProps) {
	return (
		<div className="space-y-4">
			<div className="space-y-2">
				{PROPERTY_OPTIONS.map(option => {
					const id = `${idPrefix}-${option.key}`

					return (
						<div
							key={option.key}
							className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2.5"
						>
							<div>
								<Label htmlFor={id} className="text-sm font-medium">
									{option.label}
								</Label>
								<p className="text-xs text-muted-foreground">
									{option.description}
								</p>
							</div>
							<Switch
								id={id}
								checked={settings.properties[option.key]}
								onCheckedChange={checked => onPropertyChange(option.key, checked)}
							/>
						</div>
					)
				})}
			</div>

			<FormField
				id={`${idPrefix}-ussd`}
				label="USSD string"
				required
				hint="Short code customers dial, e.g. *120*1234#"
				error={errors.ussd}
			>
				<Input
					id={`${idPrefix}-ussd`}
					value={settings.ussd}
					onChange={event => onFieldChange('ussd', event.target.value)}
					aria-invalid={Boolean(errors.ussd)}
				/>
			</FormField>

			<FormField
				id={`${idPrefix}-terms`}
				label="Terms and conditions URL"
				required
				hint="Public URL linked in SMS messages"
				error={errors.terms_url}
			>
				<Input
					id={`${idPrefix}-terms`}
					type="url"
					value={settings.terms_url}
					onChange={event => onFieldChange('terms_url', event.target.value)}
					aria-invalid={Boolean(errors.terms_url)}
				/>
			</FormField>
		</div>
	)
}

export default PartnerSettingsForm
