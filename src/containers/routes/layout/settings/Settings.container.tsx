import React, { useState } from 'react'
import Settings from '@/components/routes/layout/settings/Settings.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { saveSettingsRequest } from '@/redux/actions/Settings.action'
import { DEFAULT_SETTINGS, ENV_API_BASE_URL } from '@/redux/Settings.storage'
import type { Thresholds } from '@/redux/types/Settings.type'
import {
	MIN_POLL_SECONDS,
	parseSettingsForm,
	thresholdFields,
	toSettingsForm,
	type SettingsErrors,
	type SettingsForm,
} from './Settings.helper'

function SettingsContainer() {
	const dispatch = useAppDispatch()

	const { isSaving, ...settings } = useAppSelector(state => state.settings)

	const [form, setForm] = useState<SettingsForm>(() => toSettingsForm(settings))
	const [errors, setErrors] = useState<SettingsErrors>({})

	const handleOnThresholdChange = (key: keyof Thresholds, value: string) => {
		setForm(current => ({ ...current, thresholds: { ...current.thresholds, [key]: value } }))
		setErrors(current => ({ ...current, [key]: undefined }))
	}

	const handleOnFieldChange = (key: 'poll_seconds' | 'api_base_url', value: string) => {
		setForm(current => ({ ...current, [key]: value }))
		setErrors(current => ({ ...current, [key]: undefined }))
	}

	const handleOnRestoreDefaultsClick = () => {
		setForm(toSettingsForm({ ...DEFAULT_SETTINGS, api_base_url: form.api_base_url }))
		setErrors({})
	}

	const handleOnSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const result = parseSettingsForm(form)

		if (!result.settings) {
			setErrors(result.errors)
			return
		}

		dispatch(saveSettingsRequest(result.settings))
	}

	return (
		<>
			<Settings
				form={form}
				errors={errors}
				thresholdFields={thresholdFields}
				minPollSeconds={MIN_POLL_SECONDS}
				defaultPollSeconds={DEFAULT_SETTINGS.poll_seconds}
				isSampleMode={settings.api_base_url.length === 0}
				isApiBaseUrlLocked={ENV_API_BASE_URL.length > 0}
				isSaving={isSaving}
				onThresholdChange={handleOnThresholdChange}
				onFieldChange={handleOnFieldChange}
				onRestoreDefaultsClick={handleOnRestoreDefaultsClick}
				onSubmit={handleOnSubmit}
			/>
		</>
	)
}

export default SettingsContainer
