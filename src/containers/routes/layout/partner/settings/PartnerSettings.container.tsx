import React, { useState } from 'react'
import PartnerSettings from '@/components/routes/layout/partner/settings/PartnerSettings.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { updatePartnerSettingsRequest } from '@/redux/actions/Partner.action'
import type {
	Partner,
	PartnerProperties,
	PartnerSettings as PartnerSettingsType,
} from '@/redux/types/Partner.type'
import {
	validatePartnerSettings,
	type PartnerSettingsErrors,
} from '@/components/shared/partner-settings-form/PartnerSettingsForm.helper'

type PartnerSettingsContainerProps = {
	partner: Partner
}

const toSettings = (partner: Partner): PartnerSettingsType => ({
	properties: { ...partner.properties },
	ussd: partner.ussd,
	terms_url: partner.terms_url,
})

function PartnerSettingsContainer({ partner }: PartnerSettingsContainerProps) {
	const dispatch = useAppDispatch()

	const isSaving = useAppSelector(state => state.partners.isSaving)

	const [settings, setSettings] = useState<PartnerSettingsType>(() => toSettings(partner))
	const [errors, setErrors] = useState<PartnerSettingsErrors>({})

	const isDirty = JSON.stringify(settings) !== JSON.stringify(toSettings(partner))

	const handleOnPropertyChange = (key: keyof PartnerProperties, value: boolean) => {
		setSettings(current => ({
			...current,
			properties: { ...current.properties, [key]: value },
		}))
	}

	const handleOnFieldChange = (key: 'ussd' | 'terms_url', value: string) => {
		setSettings(current => ({ ...current, [key]: value }))
		setErrors(current => ({ ...current, [key]: undefined }))
	}

	const handleOnResetClick = () => {
		setSettings(toSettings(partner))
		setErrors({})
	}

	const handleOnSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const trimmed = {
			...settings,
			ussd: settings.ussd.trim(),
			terms_url: settings.terms_url.trim(),
		}
		const validation = validatePartnerSettings(trimmed)

		if (Object.values(validation).some(Boolean)) {
			setErrors(validation)
			return
		}

		dispatch(updatePartnerSettingsRequest(partner.ref, trimmed))
	}

	return (
		<>
			<PartnerSettings
				settings={settings}
				errors={errors}
				isDirty={isDirty}
				isSaving={isSaving}
				onPropertyChange={handleOnPropertyChange}
				onFieldChange={handleOnFieldChange}
				onResetClick={handleOnResetClick}
				onSubmit={handleOnSubmit}
			/>
		</>
	)
}

export default PartnerSettingsContainer
