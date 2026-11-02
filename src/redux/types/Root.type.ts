import type { AlertState } from './Alert.type'
import type { AuthState } from './Auth.type'
import type { CampaignsState } from './Campaign.type'
import type { CustomerState } from './Customer.type'
import type { DashboardState } from './Dashboard.type'
import type { NotificationState } from './Notification.type'
import type { PartnersState } from './Partner.type'
import type { SettingsState } from './Settings.type'
import type { ThemeState } from './Theme.type'

export interface RootState {
	auth: AuthState
	system: {
		notification: NotificationState
		theme: ThemeState
	}
	settings: SettingsState
	partners: PartnersState
	campaigns: CampaignsState
	customer: CustomerState
	dashboard: DashboardState
	alerts: AlertState
}
