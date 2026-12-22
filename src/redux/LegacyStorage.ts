import type { PersistedState } from 'redux-persist'
import type { ChangeLogEntry } from '@/redux/types/ChangeLog.type'
import type { CanvasElement } from '@/redux/types/Content.type'
import type { Settings } from '@/redux/types/Settings.type'
import type { ThemeMode } from '@/redux/types/Theme.type'

// ONE-TIME MIGRATION. Before redux-persist, each slice was saved under its own key. On the first
// load of this version those values are moved into the persisted state, so admins keep their
// thresholds, theme, acknowledged alerts, change log and content canvas. Delete this file (and `migrate` in
// Root.reducer.ts) once every admin has opened the new version.
const LEGACY_KEYS = {
	settings: 'equinox_settings',
	theme: 'equinox_theme',
	alerts: 'equinox_acknowledged_alerts',
	changeLog: 'equinox_change_log',
	content: 'equinox_content_canvas',
}

const read = <T>(key: string): T | undefined => {
	try {
		const value = window.localStorage.getItem(key)
		return value ? (JSON.parse(value) as T) : undefined
	} catch {
		return undefined
	}
}

// Called by redux-persist before the saved state is loaded. `state` is undefined when nothing
// has been saved with redux-persist yet.
export const migrateLegacyStorage = async (state: PersistedState): Promise<PersistedState> => {
	if (state) return state

	const settings = read<Partial<Settings>>(LEGACY_KEYS.settings)
	const theme = read<ThemeMode>(LEGACY_KEYS.theme)
	const acknowledged = read<string[]>(LEGACY_KEYS.alerts)
	const changeLog = read<ChangeLogEntry[]>(LEGACY_KEYS.changeLog)
	const elements = read<CanvasElement[]>(LEGACY_KEYS.content)

	Object.values(LEGACY_KEYS).forEach(key => window.localStorage.removeItem(key))

	if (!settings && !theme && !acknowledged && !changeLog && !elements) return state

	// The settings transform fills in any missing thresholds.
	const migrated = {
		...(settings?.thresholds && {
			settings: { thresholds: settings.thresholds, poll_seconds: settings.poll_seconds },
		}),
		...(theme && { theme: { mode: theme } }),
		...(acknowledged && { alerts: { acknowledged } }),
		...(changeLog && { changeLog: { entries: changeLog } }),
		...(elements && { content: { elements } }),
	}

	return migrated as unknown as PersistedState
}
