import type React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import PageHeader from '@/containers/shared/PageHeader.container'
import Panel from '@/components/shared/Panel.component'
import FormField from '@/components/shared/FormField.component'
import type { SettingsErrors, SettingsForm } from '@/containers/routes/settings/Settings.helper'
import type { Thresholds } from '@/redux/types/Settings.type'

type SettingsProps = {
	form: SettingsForm
	errors: SettingsErrors
	thresholdFields: { key: keyof Thresholds; label: string; hint: string }[]
	minPollSeconds: number
	defaultPollSeconds: number
	apiBaseUrl: string
	onThresholdChange: (key: keyof Thresholds, value: string) => void
	onFieldChange: (key: 'poll_seconds', value: string) => void
	onRestoreDefaultsClick: () => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function Settings({
	form,
	errors,
	thresholdFields,
	minPollSeconds,
	defaultPollSeconds,
	apiBaseUrl,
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
						<Button type="submit">Save settings</Button>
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
								apiBaseUrl
									? 'Set by VITE_HTTP in .env; sign-in goes through Draco.'
									: 'VITE_HTTP is not set in .env, so no data can load.'
							}
						>
							<Input
								id="api-base-url"
								type="text"
								value={apiBaseUrl}
								readOnly
								disabled
							/>
						</FormField>
					</Panel>
				</div>
			</div>
		</form>
	)
}

export default Settings
