import { call, put, takeEvery, takeLatest } from 'redux-saga/effects'
import { CustomerService } from '@/api/services/Customer.service'
import type { CustomerActionApiResponse, CustomerRewardsApiResponse } from '../types/Customer.type'
import {
	CUSTOMER_ACTIONS,
	searchRewardsRequest,
	searchRewardsSuccess,
	searchRewardsFailure,
	awardRewardSuccess,
	awardRewardFailure,
} from '../actions/Customer.action'
import { fetchPartnersRequest } from '../actions/Partner.action'
import { addSystemNotification } from '../actions/Notification.action'

type CustomerAction<T> = { type: string; payload: T }

function* handleSearchRewardsRequest(
	action: CustomerAction<{ msisdn: string; partnerRef: string }>
) {
	const { msisdn, partnerRef } = action.payload

	try {
		const response: CustomerRewardsApiResponse = yield call(
			CustomerService.searchRewards,
			msisdn,
			partnerRef
		)

		if (!response.success) {
			yield put(
				searchRewardsFailure(
					response.message ?? 'Could not search rewards. Please try again.'
				)
			)
			return
		}

		yield put(searchRewardsSuccess(response.rewards))
	} catch {
		yield put(searchRewardsFailure('Could not search rewards. Please try again.'))
	}
}

function* handleAwardRewardRequest(
	action: CustomerAction<{ msisdn: string; partnerRef: string; voucherRef: string }>
) {
	const { msisdn, partnerRef, voucherRef } = action.payload

	try {
		const response: CustomerActionApiResponse = yield call(
			CustomerService.awardReward,
			msisdn,
			partnerRef,
			voucherRef
		)

		if (!response.success) {
			const message = response.message ?? 'Please try again.'
			yield put(awardRewardFailure(message))
			yield put(
				addSystemNotification({ type: 'error', title: 'Could not award reward', message })
			)
			return
		}

		yield put(awardRewardSuccess())
		yield put(addSystemNotification({ type: 'success', title: 'Reward awarded' }))
		yield put(searchRewardsRequest(msisdn, partnerRef))
		yield put(fetchPartnersRequest())
	} catch {
		yield put(awardRewardFailure('Please try again.'))
		yield put(
			addSystemNotification({
				type: 'error',
				title: 'Could not award reward',
				message: 'Please try again.',
			})
		)
	}
}

function* handleResendSmsRequest(action: CustomerAction<{ msisdn: string; rewardRef: string }>) {
	const { msisdn, rewardRef } = action.payload

	try {
		const response: CustomerActionApiResponse = yield call(
			CustomerService.resendSms,
			msisdn,
			rewardRef
		)

		yield put(
			addSystemNotification(
				response.success
					? { type: 'success', title: 'SMS sent' }
					: { type: 'error', title: 'Could not resend SMS', message: response.message }
			)
		)
	} catch {
		yield put(
			addSystemNotification({
				type: 'error',
				title: 'Could not resend SMS',
				message: 'Please try again.',
			})
		)
	}
}

export function* customerSaga() {
	yield takeLatest(CUSTOMER_ACTIONS.SEARCH_REWARDS_REQUEST, handleSearchRewardsRequest)
	yield takeLatest(CUSTOMER_ACTIONS.AWARD_REWARD_REQUEST, handleAwardRewardRequest)
	yield takeEvery(CUSTOMER_ACTIONS.RESEND_SMS_REQUEST, handleResendSmsRequest)
}
