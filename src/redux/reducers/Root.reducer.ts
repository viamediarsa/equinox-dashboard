import { combineReducers } from 'redux'
import { createTransform, persistReducer } from 'redux-persist'
import storage from 'redux-persist/es/storage'
import type { RootAction, RootState } from '@/redux/types/Root.type'
import type { SettingsState } from '@/redux/types/Settings.type'
import { migrateLegacyStorage } from '@/redux/LegacyStorage'
import { authReducer } from './Auth.reducer'
import { notificationReducer } from './Notification.reducer'
import { themeReducer } from './Theme.reducer'
import { DEFAULT_SETTINGS, settingsReducer } from './Settings.reducer'
import { partnerReducer } from './Partner.reducer'
import { changeLogReducer } from './ChangeLog.reducer'
import { campaignReducer } from './Campaign.reducer'
import { customerReducer } from './Customer.reducer'
import { dashboardReducer } from './Dashboard.reducer'
import { alertReducer } from './Alert.reducer'
import { contentReducer } from './Content.reducer'

// Register every reducer here.
export const RootReducer = combineReducers({
	auth: authReducer,
	notification: notificationReducer,
	theme: themeReducer,
	settings: settingsReducer,
	partners: partnerReducer,
	changeLog: changeLogReducer,
	campaigns: campaignReducer,
	customer: customerReducer,
	dashboard: dashboardReducer,
	alerts: alertReducer,
	content: contentReducer,
})

// Choose which slices are saved (in localStorage) and restored after a refresh.
// Add a slice's name to keep it, leave it out to reset it on every refresh.
// auth is left out on purpose: the Draco session cookie decides who is signed in.
const PERSISTED_SLICES: (keyof RootState)[] = [
	'theme',
	'settings',
	'alerts',
	'changeLog',
	'content',
]

// When saved settings are loaded, fill in any threshold added since they were saved.
export const mergeDefaultSettings = createTransform<SettingsState, SettingsState>(
	null,
	saved => ({
		thresholds: { ...DEFAULT_SETTINGS.thresholds, ...saved.thresholds },
		poll_seconds: saved.poll_seconds ?? DEFAULT_SETTINGS.poll_seconds,
	}),
	{ whitelist: ['settings'] }
)

// The arrow wrapper only smooths over a typing difference between redux 5 and redux-persist 6.
export const PersistedRootReducer = persistReducer<RootState, RootAction>(
	{
		key: 'root',
		storage,
		whitelist: PERSISTED_SLICES,
		transforms: [mergeDefaultSettings],
		migrate: migrateLegacyStorage,
	},
	(state, action) => RootReducer(state, action)
)
