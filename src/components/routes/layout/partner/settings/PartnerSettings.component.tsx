import type React from 'react'
import { Button } from '@/components/ui/button'
import Panel from '@/components/shared/panel/Panel.component'
import PartnerSettingsForm from '@/components/shared/partner-settings-form/PartnerSettingsForm.component'
import type { PartnerSettingsErrors } from '@/components/shared/partner-settings-form/PartnerSettingsForm.helper'
import type {
	PartnerProperties,
	PartnerSettings as PartnerSettingsType,
} from '@/redux/types/Partner.type'

type PartnerSettingsProps = {
	settings: PartnerSettingsType
	errors: PartnerSettingsErrors
	isDirty: boolean
	isSaving: boolean
	onPropertyChange: (key: keyof PartnerProperties, value: boolean) => void
	onFieldChange: (key: 'ussd' | 'terms_url', value: string) => void
	onResetClick: () => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function PartnerSettings({
	settings,
	errors,
	isDirty,
	isSaving,
	onPropertyChange,
	onFieldChange,
	onResetClick,
	onSubmit,
}: PartnerSettingsProps) {
	return (
		<Panel className="max-w-2xl">
			<form onSubmit={onSubmit}>
				<PartnerSettingsForm
					idPrefix="partner-settings"
					settings={settings}
					errors={errors}
					onPropertyChange={onPropertyChange}
					onFieldChange={onFieldChange}
				/>

				<div className="mt-5 flex justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						disabled={!isDirty}
						onClick={onResetClick}
					>
						Reset
					</Button>
					<Button type="submit" disabled={!isDirty || isSaving}>
						{isSaving ? 'Saving…' : 'Save settings'}
					</Button>
				</div>
			</form>
		</Panel>
	)
}

export default PartnerSettings
