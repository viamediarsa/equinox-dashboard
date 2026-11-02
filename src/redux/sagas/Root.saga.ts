import { all } from 'redux-saga/effects'
import { notificationSaga } from './Notification.saga'
import { themeSaga } from './Theme.saga'
import { settingsSaga } from './Settings.saga'
import { partnerSaga } from './Partner.saga'
import { campaignSaga } from './Campaign.saga'
import { customerSaga } from './Customer.saga'
import { dashboardSaga } from './Dashboard.saga'
import { alertSaga } from './Alert.saga'
import { authSaga } from './Auth.saga'

export function* RootSaga() {
	yield all([
		authSaga(),
		notificationSaga(),
		themeSaga(),
		settingsSaga(),
		partnerSaga(),
		campaignSaga(),
		customerSaga(),
		dashboardSaga(),
		alertSaga(),
	])
}
