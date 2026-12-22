import { addDays } from 'date-fns'
import { call, put, select, takeEvery, takeLatest } from 'redux-saga/effects'
import { apiDelete, apiGet, apiPost, apiPut, ApiError, errorMessage } from '@/api/Api.handler'
import { PARTNER_ENDPOINTS } from '@/api/endpoints/Partner.endpoints'
import { EquinoxMapper } from '@/api/Equinox.mapper'
import type {
	EquinoxAllocationStockResponse,
	EquinoxNewTypeResponse,
	EquinoxPartnerBundle,
	EquinoxPartnerBundlesResponse,
} from '@/api/Equinox.type'
import { ENV } from '@/config/Env'
import { Health } from '@/utils/Health'
import { navigate } from '@/utils/Navigator'
import { Reports } from '@/utils/Reports'
import { notAvailableYet } from './Saga.helper'
import type { CreateAllocationPayload, Partner, StockReportRow } from '@/redux/types/Partner.type'
import type { RootState } from '@/redux/types/Root.type'
import {
	PARTNER_ACTIONS,
	fetchPartnersSuccess,
	fetchPartnersFailure,
	savePartnerSuccess,
	savePartnerFailure,
	downloadStockReportDone,
	type createAllocationRequest,
	type createPartnerRequest,
	type createTemplateRequest,
	type createVoucherRequest,
	type deletePartnerRequest,
	type deleteTemplateRequest,
	type downloadStockReportRequest,
	type expireVoucherRequest,
	type topUpVoucherStockRequest,
	type updatePartnerSettingsRequest,
	type updateTemplateRequest,
	type updateVoucherDatesRequest,
} from '@/redux/actions/Partner.action'
import { addChangeLogEntry } from '@/redux/actions/ChangeLog.action'
import { addSystemNotification } from '@/redux/actions/Notification.action'

const VOUCHER_VALUE_UNIT = 'zar'
const TOP_UP_DEFAULT_DAYS = 90

const toPartner = (bundle: EquinoxPartnerBundle): Partner =>
	EquinoxMapper.toPartner(
		bundle.partner,
		bundle.typeDetails,
		EquinoxMapper.countProvisionErrors(bundle.provisionErrors)
	)

// A request for a feature the Equinox private API has no route for yet.
const notAvailable = (feature: string) => () =>
	Promise.reject(new ApiError(notAvailableYet(feature), null))

const selectPartner = (partnerRef: string) => (state: RootState) =>
	state.partners.partners?.find(partner => partner.ref === partnerRef) ?? null

// The server gathers the partner, its voucher details and failed provisions in one request.
function* loadPartner(partnerRef: string) {
	const bundle: EquinoxPartnerBundle = yield call(
		apiGet<EquinoxPartnerBundle>,
		PARTNER_ENDPOINTS.BUNDLE(partnerRef)
	)

	return toPartner(bundle)
}

function* handleFetchPartners() {
	try {
		// One request: the server loads every partner (only its tenant partner, if it has one).
		const response: EquinoxPartnerBundlesResponse = yield call(
			apiGet<EquinoxPartnerBundlesResponse>,
			PARTNER_ENDPOINTS.BUNDLES()
		)
		const partners = response.partners.map(toPartner)

		yield put(
			fetchPartnersSuccess(
				ENV.FILTER_PARTNER
					? partners.filter(partner => partner.ref === ENV.FILTER_PARTNER)
					: partners
			)
		)
	} catch (error) {
		yield put(fetchPartnersFailure(errorMessage(error, 'Could not load partners.')))
	}
}

// Runs a change on the Equinox API, then reloads the partner so the store gets fresh data.
// Returns whether it worked.
function* savePartner(
	request: () => Promise<unknown>,
	partnerRef: string,
	successTitle: string,
	changeMessage: string,
	errorTitle: string
) {
	try {
		yield call(request)
		const partner: Partner = yield call(loadPartner, partnerRef)

		yield put(savePartnerSuccess(partner))
		yield put(addChangeLogEntry({ partner_ref: partnerRef, message: changeMessage }))
		yield put(addSystemNotification({ type: 'success', title: successTitle }))
		return true
	} catch (error) {
		const message = errorMessage(error, 'Please try again.')
		yield put(savePartnerFailure(message))
		yield put(addSystemNotification({ type: 'error', title: errorTitle, message }))
		return false
	}
}

function* handleCreatePartner(action: ReturnType<typeof createPartnerRequest>) {
	const partner = action.payload

	const isSaved: boolean = yield call(
		savePartner,
		notAvailable('Creating partners'),
		partner.ref,
		`${partner.name} created`,
		'Partner created',
		'Could not create partner'
	)

	if (isSaved) navigate(`/partners/${partner.ref}`)
}

function* handleDeletePartner(action: ReturnType<typeof deletePartnerRequest>) {
	yield call(
		savePartner,
		notAvailable('Deleting partners'),
		action.payload.partnerRef,
		'Partner deleted',
		'Partner deleted',
		'Could not delete partner'
	)
}

function* handleUpdatePartnerSettings(action: ReturnType<typeof updatePartnerSettingsRequest>) {
	const { partnerRef, settings } = action.payload
	// Equinox needs the name and currency on every update; they are sent back unchanged.
	const partner: Partner | null = yield select(selectPartner(partnerRef))

	yield call(
		savePartner,
		() =>
			partner
				? apiPut(
						PARTNER_ENDPOINTS.PARTNER(partnerRef),
						EquinoxMapper.fromPartnerSettings(partner, settings)
					)
				: Promise.reject(new ApiError('This partner is not loaded.', null)),
		partnerRef,
		'Settings saved',
		'Partner settings updated',
		'Could not save settings'
	)
}

function* handleCreateTemplate(action: ReturnType<typeof createTemplateRequest>) {
	const { partnerRef, template } = action.payload

	yield call(
		savePartner,
		() =>
			apiPost(PARTNER_ENDPOINTS.TEMPLATES(partnerRef), {
				parent: 'PARTNER',
				parentRef: partnerRef,
				type: template.type,
				value: template.value,
			}),
		partnerRef,
		'Template created',
		`${template.type} template created`,
		'Could not create template'
	)
}

function* handleUpdateTemplate(action: ReturnType<typeof updateTemplateRequest>) {
	const { partnerRef, templateRef, template } = action.payload

	yield call(
		savePartner,
		() =>
			apiPut(PARTNER_ENDPOINTS.TEMPLATE(partnerRef, templateRef), {
				parent: 'PARTNER',
				parentRef: partnerRef,
				type: template.type,
				value: template.value,
			}),
		partnerRef,
		'Template saved',
		`${template.type} template updated`,
		'Could not save template'
	)
}

function* handleDeleteTemplate(action: ReturnType<typeof deleteTemplateRequest>) {
	const { partnerRef, templateRef } = action.payload

	yield call(
		savePartner,
		() => apiDelete(PARTNER_ENDPOINTS.TEMPLATE(partnerRef, templateRef)),
		partnerRef,
		'Template deleted',
		`Template ${templateRef} deleted`,
		'Could not delete template'
	)
}

// Equinox names a new type's partner properties after a key like `<base>[value]`, which the
// type group's "new type" template tells us.
const createVoucher = async (
	partnerRef: string,
	voucher: ReturnType<typeof createVoucherRequest>['payload']['voucher']
) => {
	const template = await apiGet<EquinoxNewTypeResponse>(
		PARTNER_ENDPOINTS.NEW_TYPE(partnerRef, voucher.group_id)
	)
	const baseName = template.properties?.[0]?.name.split('[')[0]

	if (!baseName) throw new ApiError('This voucher group has no type template.', 422)

	return apiPost(PARTNER_ENDPOINTS.TYPES(partnerRef), {
		typeGroup: voucher.group_id,
		validity: voucher.validity,
		validityUnit: voucher.validity_unit,
		marketValue: voucher.market_value.toFixed(2),
		userCost: voucher.user_cost.toFixed(2),
		partnerCost: voucher.partner_cost.toFixed(2),
		claimableHours: voucher.claimable_hours,
		[baseName]: {
			value: String(Math.trunc(voucher.market_value)),
			valueUnit: VOUCHER_VALUE_UNIT,
			campaignId: voucher.campaign_ref,
		},
	})
}

function* handleCreateVoucher(action: ReturnType<typeof createVoucherRequest>) {
	const { partnerRef, voucher } = action.payload

	yield call(
		savePartner,
		() => createVoucher(partnerRef, voucher),
		partnerRef,
		`${voucher.name} created`,
		`Voucher ${voucher.name} created`,
		'Could not create voucher'
	)
}

const createAllocation = (
	partnerRef: string,
	voucherRef: string,
	allocation: CreateAllocationPayload
) =>
	apiPost(PARTNER_ENDPOINTS.ALLOCATIONS(partnerRef), {
		typeRef: voucherRef,
		startAt: allocation.start_at,
		endAt: allocation.end_at,
		unlimited: allocation.available === null,
		available: allocation.available === null ? '' : String(allocation.available),
		autoProvision: true,
	})

function* handleCreateAllocation(action: ReturnType<typeof createAllocationRequest>) {
	const { partnerRef, voucherRef, allocation } = action.payload
	const size =
		allocation.available === null ? 'unlimited' : allocation.available.toLocaleString('en-US')

	yield call(
		savePartner,
		() => createAllocation(partnerRef, voucherRef, allocation),
		partnerRef,
		'Allocation created',
		`${voucherRef} allocation added (${size})`,
		'Could not create allocation'
	)
}

function* handleExpireVoucher(action: ReturnType<typeof expireVoucherRequest>) {
	const { partnerRef, voucherRef } = action.payload

	yield call(
		savePartner,
		notAvailable('Expiring vouchers'),
		partnerRef,
		'Voucher expired',
		`${voucherRef} expired`,
		'Could not expire voucher'
	)
}

function* handleUpdateVoucherDates(action: ReturnType<typeof updateVoucherDatesRequest>) {
	const { partnerRef, voucherRef, dates } = action.payload

	yield call(
		savePartner,
		notAvailable('Changing voucher dates'),
		partnerRef,
		'Dates updated',
		`${voucherRef} dates set to ${dates.start_at.slice(0, 10)} → ${dates.end_at.slice(0, 10)}`,
		'Could not update dates'
	)
}

// Equinox has no stock top-up, so a top-up is a new allocation running to the voucher's end.
function* handleTopUpVoucherStock(action: ReturnType<typeof topUpVoucherStockRequest>) {
	const { partnerRef, voucherRef, amount } = action.payload
	const partner: Partner | null = yield select(selectPartner(partnerRef))
	const voucher = partner
		? Health.getVouchers(partner).find(item => item.ref === voucherRef)
		: null

	const now = new Date()
	const endAt =
		voucher?.end_at && new Date(voucher.end_at) > now
			? voucher.end_at
			: addDays(now, TOP_UP_DEFAULT_DAYS).toISOString()

	yield call(
		savePartner,
		() =>
			createAllocation(partnerRef, voucherRef, {
				start_at: now.toISOString(),
				end_at: endAt,
				available: amount,
			}),
		partnerRef,
		'Stock topped up',
		`${voucherRef} stock topped up by ${amount.toLocaleString('en-US')}`,
		'Could not top up stock'
	)
}

function* handleDownloadStockReport(action: ReturnType<typeof downloadStockReportRequest>) {
	const { partnerRef, partnerName } = action.payload

	try {
		const response: EquinoxAllocationStockResponse = yield call(
			apiGet<EquinoxAllocationStockResponse>,
			PARTNER_ENDPOINTS.STOCK_REPORT(partnerRef),
			{ onlyActiveAllocations: true }
		)
		const rows: StockReportRow[] = (response.report ?? []).map(EquinoxMapper.toStockReportRow)

		if (rows.length === 0) {
			yield put(
				addSystemNotification({
					type: 'info',
					title: 'No stock to report',
					message: 'This partner has no active allocations.',
				})
			)
			return
		}

		yield call(
			Reports.downloadCsv,
			Reports.toStockReportCsv(rows),
			Reports.stockReportFilename(partnerName)
		)
	} catch (error) {
		yield put(
			addSystemNotification({
				type: 'error',
				title: 'Could not download stock report',
				message: errorMessage(error, 'Please try again.'),
			})
		)
	} finally {
		yield put(downloadStockReportDone())
	}
}

export function* partnerSaga() {
	yield takeLatest(PARTNER_ACTIONS.FETCH_PARTNERS_REQUEST, handleFetchPartners)
	yield takeLatest(PARTNER_ACTIONS.CREATE_PARTNER_REQUEST, handleCreatePartner)
	yield takeLatest(PARTNER_ACTIONS.DELETE_PARTNER_REQUEST, handleDeletePartner)
	yield takeLatest(PARTNER_ACTIONS.UPDATE_PARTNER_SETTINGS_REQUEST, handleUpdatePartnerSettings)
	yield takeEvery(PARTNER_ACTIONS.CREATE_TEMPLATE_REQUEST, handleCreateTemplate)
	yield takeEvery(PARTNER_ACTIONS.UPDATE_TEMPLATE_REQUEST, handleUpdateTemplate)
	yield takeEvery(PARTNER_ACTIONS.DELETE_TEMPLATE_REQUEST, handleDeleteTemplate)
	yield takeEvery(PARTNER_ACTIONS.CREATE_VOUCHER_REQUEST, handleCreateVoucher)
	yield takeEvery(PARTNER_ACTIONS.CREATE_ALLOCATION_REQUEST, handleCreateAllocation)
	yield takeEvery(PARTNER_ACTIONS.EXPIRE_VOUCHER_REQUEST, handleExpireVoucher)
	yield takeEvery(PARTNER_ACTIONS.UPDATE_VOUCHER_DATES_REQUEST, handleUpdateVoucherDates)
	yield takeEvery(PARTNER_ACTIONS.TOP_UP_VOUCHER_STOCK_REQUEST, handleTopUpVoucherStock)
	yield takeLatest(PARTNER_ACTIONS.DOWNLOAD_STOCK_REPORT_REQUEST, handleDownloadStockReport)
}
