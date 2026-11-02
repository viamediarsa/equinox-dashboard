import type React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import Panel from '@/components/shared/panel/Panel.component'
import FormField from '@/components/shared/form-field/FormField.component'
import type {
	SettingsErrors,
	SettingsForm,
} from '@/containers/routes/layout/settings/Settings.helper'
import type { Thresholds } from '@/redux/types/Settings.type'

type SettingsProps = {
	form: SettingsForm
	errors: SettingsErrors
	thresholdFields: { key: keyof Thresholds; label: string; hint: string }[]
	minPollSeconds: number
	defaultPollSeconds: number
	isSampleMode: boolean
	isApiBaseUrlLocked: boolean
	isSaving: boolean
	onThresholdChange: (key: keyof Thresholds, value: string) => void
	onFieldChange: (key: 'poll_seconds' | 'api_base_url', value: string) => void
	onRestoreDefaultsClick: () => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function Settings({
	form,
	errors,
	thresholdFields,
	minPollSeconds,
	defaultPollSeconds,
	isSampleMode,
	isApiBaseUrlLocked,
	isSaving,
	onThresholdChange,
	onFieldChange,
	onRestoreDefaultsClick,
	onSubmit,
}: SettingsProps) {
	return (
		<form onSubmit={onSubmit} noValidate>
			<PageHeader
				title="Settings"
				subtitle="Stored in this browser"
				actions={
					<>
						<Button type="button" variant="outline" onClick={onRestoreDefaultsClick}>
							Restore defaults
						</Button>
						<Button type="submit" disabled={isSaving}>
							{isSaving ? 'Saving…' : 'Save settings'}
						</Button>
					</>
				}
			/>

			<div className="grid items-start gap-4 lg:grid-cols-3">
				<Panel className="lg:col-span-2" title="Health thresholds">
					<div className="grid gap-4 sm:grid-cols-2">
						{thresholdFields.map(field => (
							<FormField
								key={field.key}
								id={`threshold-${field.key}`}
								label={field.label}
								hint={field.hint}
								error={errors[field.key]}
							>
								<Input
									id={`threshold-${field.key}`}
									type="number"
									min={0}
									inputMode="decimal"
									value={form.thresholds[field.key]}
									onChange={event =>
										onThresholdChange(field.key, event.target.value)
									}
									aria-invalid={Boolean(errors[field.key])}
								/>
							</FormField>
						))}
					</div>
				</Panel>

				<div className="space-y-4">
					<Panel title="Polling">
						<FormField
							id="poll-seconds"
							label="Refresh every (seconds)"
							hint={`Minimum ${minPollSeconds} seconds. Default ${defaultPollSeconds}.`}
							error={errors.poll_seconds}
						>
							<Input
								id="poll-seconds"
								type="number"
								min={minPollSeconds}
								inputMode="numeric"
								value={form.poll_seconds}
								onChange={event =>
									onFieldChange('poll_seconds', event.target.value)
								}
								aria-invalid={Boolean(errors.poll_seconds)}
							/>
						</FormField>
					</Panel>

					<Panel title="API connection">
						<FormField
							id="api-base-url"
							label="API base URL"
							hint={
								isApiBaseUrlLocked
									? 'Set by the deployment (VITE_HTTP); sign-in goes through Draco.'
									: isSampleMode
										? 'Empty — sample data is being used.'
										: 'Equinox reads live data from this API.'
							}
							error={errors.api_base_url}
						>
							<Input
								id="api-base-url"
								type="text"
								placeholder="/api"
								value={form.api_base_url}
								disabled={isApiBaseUrlLocked}
								onChange={event =>
									onFieldChange('api_base_url', event.target.value)
								}
								aria-invalid={Boolean(errors.api_base_url)}
							/>
						</FormField>
					</Panel>
				</div>
			</div>
		</form>
	)
}

export default Settings
