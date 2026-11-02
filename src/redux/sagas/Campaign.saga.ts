import { call, put, takeEvery, takeLatest } from 'redux-saga/effects'
import { CampaignService } from '@/api/services/Campaign.service'
import type { CampaignPayload, CampaignsApiResponse } from '../types/Campaign.type'
import {
	CAMPAIGN_ACTIONS,
	fetchCampaignsSuccess,
	fetchCampaignsFailure,
	saveCampaignSuccess,
	saveCampaignFailure,
} from '../actions/Campaign.action'
import { addSystemNotification } from '../actions/Notification.action'

type CampaignAction<T> = { type: string; payload: T }

function* handleFetchCampaignsRequest(action: CampaignAction<{ partnerRef: string }>) {
	const { partnerRef } = action.payload

	try {
		const response: CampaignsApiResponse = yield call(CampaignService.getCampaigns, partnerRef)

		if (!response.success) {
			yield put(
				fetchCampaignsFailure('Could not load campaigns right now. Please try again.')
			)
			return
		}

		yield put(fetchCampaignsSuccess(partnerRef, response.campaigns))
	} catch {
		yield put(fetchCampaignsFailure('Could not load campaigns right now. Please try again.'))
	}
}

function* saveCampaigns(
	request: () => Promise<CampaignsApiResponse>,
	partnerRef: string,
	successTitle: string,
	errorTitle: string
) {
	try {
		const response: CampaignsApiResponse = yield call(request)

		if (!response.success) {
			const message = response.message ?? 'Please try again.'
			yield put(saveCampaignFailure(message))
			yield put(addSystemNotification({ type: 'error', title: errorTitle, message }))
			return
		}

		yield put(saveCampaignSuccess(partnerRef, response.campaigns))
		yield put(addSystemNotification({ type: 'success', title: successTitle }))
	} catch {
		yield put(saveCampaignFailure('Please try again.'))
		yield put(
			addSystemNotification({
				type: 'error',
				title: errorTitle,
				message: 'Please try again.',
			})
		)
	}
}

function* handleCreateCampaignRequest(
	action: CampaignAction<{ partnerRef: string; campaign: CampaignPayload }>
) {
	const { partnerRef, campaign } = action.payload

	yield call(
		saveCampaigns,
		() => CampaignService.createCampaign(partnerRef, campaign),
		partnerRef,
		'Campaign created',
		'Could not create campaign'
	)
}

function* handleUpdateCampaignRequest(
	action: CampaignAction<{ partnerRef: string; campaignRef: string; campaign: CampaignPayload }>
) {
	const { partnerRef, campaignRef, campaign } = action.payload

	yield call(
		saveCampaigns,
		() => CampaignService.updateCampaign(partnerRef, campaignRef, campaign),
		partnerRef,
		'Campaign updated',
		'Could not update campaign'
	)
}

function* handleDeleteCampaignRequest(
	action: CampaignAction<{ partnerRef: string; campaignRef: string }>
) {
	const { partnerRef, campaignRef } = action.payload

	yield call(
		saveCampaigns,
		() => CampaignService.deleteCampaign(partnerRef, campaignRef),
		partnerRef,
		'Campaign deleted',
		'Could not delete campaign'
	)
}

export function* campaignSaga() {
	yield takeEvery(CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_REQUEST, handleFetchCampaignsRequest)
	yield takeLatest(CAMPAIGN_ACTIONS.CREATE_CAMPAIGN_REQUEST, handleCreateCampaignRequest)
	yield takeLatest(CAMPAIGN_ACTIONS.UPDATE_CAMPAIGN_REQUEST, handleUpdateCampaignRequest)
	yield takeEvery(CAMPAIGN_ACTIONS.DELETE_CAMPAIGN_REQUEST, handleDeleteCampaignRequest)
}
