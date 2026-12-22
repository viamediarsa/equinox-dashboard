import { all } from 'redux-saga/effects'
import { authSaga } from './Auth.saga'
import { notificationSaga } from './Notification.saga'
import { settingsSaga } from './Settings.saga'
import { partnerSaga } from './Partner.saga'
import { campaignSaga } from './Campaign.saga'
import { customerSaga } from './Customer.saga'
import { dashboardSaga } from './Dashboard.saga'

// Register every saga here.
export function* RootSaga() {
	yield all([
		authSaga(),
		notificationSaga(),
		settingsSaga(),
		partnerSaga(),
		campaignSaga(),
		customerSaga(),
		dashboardSaga(),
	])
}
