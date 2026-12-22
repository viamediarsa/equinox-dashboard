import { call, put, takeEvery, takeLatest } from 'redux-saga/effects'
import { apiGet, errorMessage } from '@/api/Api.handler'
import { CUSTOMER_ENDPOINTS } from '@/api/endpoints/Customer.endpoints'
import { EquinoxMapper } from '@/api/Equinox.mapper'
import type { EquinoxUserRewardsResponse } from '@/api/Equinox.type'
import { notAvailableYet } from './Saga.helper'
import {
	CUSTOMER_ACTIONS,
	searchRewardsSuccess,
	searchRewardsFailure,
	awardRewardFailure,
	type searchRewardsRequest,
} from '@/redux/actions/Customer.action'
import { addSystemNotification } from '@/redux/actions/Notification.action'

function* handleSearchRewards(action: ReturnType<typeof searchRewardsRequest>) {
	const { msisdn, partnerRef } = action.payload

	try {
		const response: EquinoxUserRewardsResponse = yield call(
			apiGet<EquinoxUserRewardsResponse>,
			CUSTOMER_ENDPOINTS.REWARDS(partnerRef, msisdn)
		)

		yield put(searchRewardsSuccess(EquinoxMapper.toCustomerRewards(response, partnerRef)))
	} catch (error) {
		yield put(searchRewardsFailure(errorMessage(error, 'Could not search rewards.')))
	}
}

// Awarding and resending SMSes only exist on the Equinox *partner* API, which needs each
// partner's own credentials. The private API this app uses has no route for them yet.
function* handleAwardReward() {
	const message = notAvailableYet('Awarding rewards')

	yield put(awardRewardFailure(message))
	yield put(addSystemNotification({ type: 'error', title: 'Could not award reward', message }))
}

function* handleResendSms() {
	yield put(
		addSystemNotification({
			type: 'error',
			title: 'Could not resend SMS',
			message: notAvailableYet('Resending SMSes'),
		})
	)
}

export function* customerSaga() {
	yield takeLatest(CUSTOMER_ACTIONS.SEARCH_REWARDS_REQUEST, handleSearchRewards)
	yield takeLatest(CUSTOMER_ACTIONS.AWARD_REWARD_REQUEST, handleAwardReward)
	yield takeEvery(CUSTOMER_ACTIONS.RESEND_SMS_REQUEST, handleResendSms)
}
