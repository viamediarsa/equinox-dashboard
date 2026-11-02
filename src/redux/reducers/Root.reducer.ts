import { combineReducers } from 'redux'
import { notificationReducer } from './Notification.reducer'
import { themeReducer } from './Theme.reducer'
import { settingsReducer } from './Settings.reducer'
import { partnerReducer } from './Partner.reducer'
import { campaignReducer } from './Campaign.reducer'
import { customerReducer } from './Customer.reducer'
import { dashboardReducer } from './Dashboard.reducer'
import { alertReducer } from './Alert.reducer'
import { authReducer } from './Auth.reducer'

export const RootReducer = combineReducers({
	auth: authReducer,
	system: combineReducers({
		notification: notificationReducer,
		theme: themeReducer,
	}),
	settings: settingsReducer,
	partners: partnerReducer,
	campaigns: campaignReducer,
	customer: customerReducer,
	dashboard: dashboardReducer,
	alerts: alertReducer,
})
