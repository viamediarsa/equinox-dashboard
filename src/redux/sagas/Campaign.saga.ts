import { call, put, takeEvery, takeLatest } from 'redux-saga/effects'
import { apiDelete, apiGet, apiPost, apiPut, errorMessage } from '@/api/Api.handler'
import { CAMPAIGN_ENDPOINTS } from '@/api/endpoints/Campaign.endpoints'
import { EquinoxMapper } from '@/api/Equinox.mapper'
import type { EquinoxCampaignResponse, EquinoxCampaignsResponse } from '@/api/Equinox.type'
import type { Campaign } from '@/redux/types/Campaign.type'
import {
	CAMPAIGN_ACTIONS,
	fetchCampaignsSuccess,
	fetchCampaignsFailure,
	fetchCampaignSuccess,
	fetchCampaignFailure,
	saveCampaignSuccess,
	saveCampaignFailure,
	type fetchCampaignsRequest,
	type fetchCampaignRequest,
	type createCampaignRequest,
	type updateCampaignRequest,
	type deleteCampaignRequest,
} from '@/redux/actions/Campaign.action'
import { addSystemNotification } from '@/redux/actions/Notification.action'

function* loadCampaigns(partnerRef: string) {
	const response: EquinoxCampaignsResponse = yield call(
		apiGet<EquinoxCampaignsResponse>,
		CAMPAIGN_ENDPOINTS.LIST(partnerRef)
	)

	return (response.campaigns ?? []).map(EquinoxMapper.toCampaign)
}

function* handleFetchCampaigns(action: ReturnType<typeof fetchCampaignsRequest>) {
	const { partnerRef } = action.payload

	try {
		const campaigns: Campaign[] = yield call(loadCampaigns, partnerRef)
		yield put(fetchCampaignsSuccess(partnerRef, campaigns))
	} catch (error) {
		yield put(fetchCampaignsFailure(errorMessage(error, 'Could not load campaigns.')))
	}
}

// The list has no properties, so the edit dialog loads the campaign itself first.
function* handleFetchCampaign(action: ReturnType<typeof fetchCampaignRequest>) {
	const { partnerRef, campaignRef } = action.payload

	try {
		const response: EquinoxCampaignResponse = yield call(
			apiGet<EquinoxCampaignResponse>,
			CAMPAIGN_ENDPOINTS.BY_REF(partnerRef, campaignRef)
		)
		yield put(fetchCampaignSuccess(partnerRef, EquinoxMapper.toCampaignDetail(response)))
	} catch (error) {
		const message = errorMessage(error, 'Please try again.')
		yield put(fetchCampaignFailure(message))
		yield put(
			addSystemNotification({ type: 'error', title: 'Could not load campaign', message })
		)
	}
}

// Runs a create / update / delete, then reloads the partner's campaigns.
function* saveCampaign(
	request: () => Promise<unknown>,
	partnerRef: string,
	successTitle: string,
	errorTitle: string
) {
	try {
		yield call(request)
		const campaigns: Campaign[] = yield call(loadCampaigns, partnerRef)

		yield put(saveCampaignSuccess(partnerRef, campaigns))
		yield put(addSystemNotification({ type: 'success', title: successTitle }))
	} catch (error) {
		const message = errorMessage(error, 'Please try again.')
		yield put(saveCampaignFailure(message))
		yield put(addSystemNotification({ type: 'error', title: errorTitle, message }))
	}
}

function* handleCreateCampaign(action: ReturnType<typeof createCampaignRequest>) {
	const { partnerRef, campaign } = action.payload

	yield call(
		saveCampaign,
		() =>
			apiPost(
				CAMPAIGN_ENDPOINTS.LIST(partnerRef),
				EquinoxMapper.fromCampaignPayload(campaign)
			),
		partnerRef,
		'Campaign created',
		'Could not create campaign'
	)
}

function* handleUpdateCampaign(action: ReturnType<typeof updateCampaignRequest>) {
	const { partnerRef, campaignRef, campaign } = action.payload

	yield call(
		saveCampaign,
		() =>
			apiPut(
				CAMPAIGN_ENDPOINTS.BY_REF(partnerRef, campaignRef),
				EquinoxMapper.fromCampaignPayload(campaign)
			),
		partnerRef,
		'Campaign updated',
		'Could not update campaign'
	)
}

function* handleDeleteCampaign(action: ReturnType<typeof deleteCampaignRequest>) {
	const { partnerRef, campaignRef } = action.payload

	yield call(
		saveCampaign,
		() => apiDelete(CAMPAIGN_ENDPOINTS.BY_REF(partnerRef, campaignRef)),
		partnerRef,
		'Campaign deleted',
		'Could not delete campaign'
	)
}

export function* campaignSaga() {
	yield takeEvery(CAMPAIGN_ACTIONS.FETCH_CAMPAIGNS_REQUEST, handleFetchCampaigns)
	yield takeLatest(CAMPAIGN_ACTIONS.FETCH_CAMPAIGN_REQUEST, handleFetchCampaign)
	yield takeLatest(CAMPAIGN_ACTIONS.CREATE_CAMPAIGN_REQUEST, handleCreateCampaign)
	yield takeLatest(CAMPAIGN_ACTIONS.UPDATE_CAMPAIGN_REQUEST, handleUpdateCampaign)
	yield takeEvery(CAMPAIGN_ACTIONS.DELETE_CAMPAIGN_REQUEST, handleDeleteCampaign)
}
