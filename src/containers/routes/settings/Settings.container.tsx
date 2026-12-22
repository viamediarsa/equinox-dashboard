import React, { useState } from 'react'
import Settings from '@/components/routes/settings/Settings.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { saveSettings } from '@/redux/actions/Settings.action'
import { ENV } from '@/config/Env'
import { DEFAULT_SETTINGS } from '@/redux/reducers/Settings.reducer'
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

	const settings = useAppSelector(state => state.settings)

	const [form, setForm] = useState<SettingsForm>(() => toSettingsForm(settings))
	const [errors, setErrors] = useState<SettingsErrors>({})

	const handleOnThresholdChange = (key: keyof Thresholds, value: string) => {
		setForm(current => ({ ...current, thresholds: { ...current.thresholds, [key]: value } }))
		setErrors(current => ({ ...current, [key]: undefined }))
	}

	const handleOnFieldChange = (key: 'poll_seconds', value: string) => {
		setForm(current => ({ ...current, [key]: value }))
		setErrors(current => ({ ...current, [key]: undefined }))
	}

	const handleOnRestoreDefaultsClick = () => {
		setForm(toSettingsForm(DEFAULT_SETTINGS))
		setErrors({})
	}

	const handleOnSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const result = parseSettingsForm(form)

		if (!result.settings) {
			setErrors(result.errors)
			return
		}

		dispatch(saveSettings(result.settings))
	}

	return (
		<>
			<Settings
				form={form}
				errors={errors}
				thresholdFields={thresholdFields}
				minPollSeconds={MIN_POLL_SECONDS}
				defaultPollSeconds={DEFAULT_SETTINGS.poll_seconds}
				apiBaseUrl={ENV.API_URL}
				onThresholdChange={handleOnThresholdChange}
				onFieldChange={handleOnFieldChange}
				onRestoreDefaultsClick={handleOnRestoreDefaultsClick}
				onSubmit={handleOnSubmit}
			/>
		</>
	)
}

export default SettingsContainer
