import { call, put, select, takeEvery, takeLatest } from 'redux-saga/effects'
import { TENANT_PARTNER_REF } from '@/api/Endpoints'
import { PartnerService } from '@/api/services/Partner.service'
import { navigate } from '@/utils/Navigator'
import { Reports } from '@/utils/Reports'
import { setStoredChangeLog } from '../Partner.storage'
import type {
	ChangeLogEntry,
	CreatePartnerPayload,
	DeletePartnerApiResponse,
	PartnerApiResponse,
	PartnerSettings,
	PartnersApiResponse,
	StockReportApiResponse,
	CreateAllocationPayload,
	CreateVoucherPayload,
	TemplatePayload,
	VoucherDates,
} from '../types/Partner.type'
import type { RootState } from '../types/Root.type'
import {
	PARTNER_ACTIONS,
	fetchPartnersSuccess,
	fetchPartnersFailure,
	savePartnerSuccess,
	removePartnerSuccess,
	savePartnerFailure,
	addChangeLogEntry,
	downloadStockReportDone,
} from '../actions/Partner.action'
import { addSystemNotification } from '../actions/Notification.action'

type PartnerAction<T> = { type: string; payload: T }

function* handleFetchPartnersRequest() {
	try {
		const response: PartnersApiResponse = yield call(PartnerService.getPartners)

		if (!response.success) {
			yield put(fetchPartnersFailure('Could not load partners right now. Please try again.'))
			return
		}

		yield put(
			fetchPartnersSuccess(
				TENANT_PARTNER_REF
					? response.partners.filter(partner => partner.ref === TENANT_PARTNER_REF)
					: response.partners
			)
		)
	} catch {
		yield put(fetchPartnersFailure('Could not load partners right now. Please try again.'))
	}
}

function* savePartner(
	request: () => Promise<PartnerApiResponse>,
	partnerRef: string,
	successTitle: string,
	changeMessage: string,
	errorTitle: string
) {
	try {
		const response: PartnerApiResponse = yield call(request)

		if (!response.success) {
			const message = response.message ?? 'Please try again.'
			yield put(savePartnerFailure(message))
			yield put(addSystemNotification({ type: 'error', title: errorTitle, message }))
			return false
		}

		yield put(savePartnerSuccess(response.partner))
		yield put(addChangeLogEntry({ partner_ref: partnerRef, message: changeMessage }))
		yield put(addSystemNotification({ type: 'success', title: successTitle }))
		return true
	} catch {
		yield put(savePartnerFailure('Please try again.'))
		yield put(
			addSystemNotification({
				type: 'error',
				title: errorTitle,
				message: 'Please try again.',
			})
		)
		return false
	}
}

function* handleCreatePartnerRequest(action: PartnerAction<CreatePartnerPayload>) {
	const partner = action.payload

	const isSaved: boolean = yield call(
		savePartner,
		() => PartnerService.createPartner(partner),
		partner.ref,
		`${partner.name} created`,
		'Partner created',
		'Could not create partner'
	)

	if (isSaved) navigate(`/partners/${partner.ref}`)
}

function* handleDeletePartnerRequest(action: PartnerAction<{ partnerRef: string }>) {
	const { partnerRef } = action.payload

	try {
		const response: DeletePartnerApiResponse = yield call(
			PartnerService.deletePartner,
			partnerRef
		)

		if (!response.success) {
			yield put(savePartnerFailure('Could not delete this partner. Please try again.'))
			return
		}

		yield put(removePartnerSuccess(partnerRef))
		yield put(addSystemNotification({ type: 'success', title: 'Partner deleted' }))
		navigate('/partners')
	} catch {
		yield put(savePartnerFailure('Could not delete this partner. Please try again.'))
		yield put(
			addSystemNotification({
				type: 'error',
				title: 'Could not delete partner',
				message: 'Please try again.',
			})
		)
	}
}

function* handleUpdatePartnerSettingsRequest(
	action: PartnerAction<{ partnerRef: string; settings: PartnerSettings }>
) {
	const { partnerRef, settings } = action.payload

	yield call(
		savePartner,
		() => PartnerService.updateSettings(partnerRef, settings),
		partnerRef,
		'Settings saved',
		'Partner settings updated',
		'Could not save settings'
	)
}

function* handleCreateTemplateRequest(
	action: PartnerAction<{ partnerRef: string; template: TemplatePayload }>
) {
	const { partnerRef, template } = action.payload

	yield call(
		savePartner,
		() => PartnerService.createTemplate(partnerRef, template),
		partnerRef,
		'Template created',
		`${template.type} template created`,
		'Could not create template'
	)
}

function* handleUpdateTemplateRequest(
	action: PartnerAction<{ partnerRef: string; templateRef: string; template: TemplatePayload }>
) {
	const { partnerRef, templateRef, template } = action.payload

	yield call(
		savePartner,
		() => PartnerService.updateTemplate(partnerRef, templateRef, template),
		partnerRef,
		'Template saved',
		`${template.type} template updated`,
		'Could not save template'
	)
}

function* handleDeleteTemplateRequest(
	action: PartnerAction<{ partnerRef: string; templateRef: string }>
) {
	const { partnerRef, templateRef } = action.payload

	yield call(
		savePartner,
		() => PartnerService.deleteTemplate(partnerRef, templateRef),
		partnerRef,
		'Template deleted',
		`Template ${templateRef} deleted`,
		'Could not delete template'
	)
}

function* handleCreateVoucherRequest(
	action: PartnerAction<{ partnerRef: string; voucher: CreateVoucherPayload }>
) {
	const { partnerRef, voucher } = action.payload

	yield call(
		savePartner,
		() => PartnerService.createVoucher(partnerRef, voucher),
		partnerRef,
		`${voucher.name} created`,
		`Voucher ${voucher.name} created`,
		'Could not create voucher'
	)
}

function* handleCreateAllocationRequest(
	action: PartnerAction<{
		partnerRef: string
		voucherRef: string
		allocation: CreateAllocationPayload
	}>
) {
	const { partnerRef, voucherRef, allocation } = action.payload
	const size =
		allocation.available === null ? 'unlimited' : allocation.available.toLocaleString('en-US')

	yield call(
		savePartner,
		() => PartnerService.createAllocation(partnerRef, voucherRef, allocation),
		partnerRef,
		'Allocation created',
		`${voucherRef} allocation added (${size})`,
		'Could not create allocation'
	)
}

function* handleExpireVoucherRequest(
	action: PartnerAction<{ partnerRef: string; voucherRef: string }>
) {
	const { partnerRef, voucherRef } = action.payload

	yield call(
		savePartner,
		() => PartnerService.expireVoucher(partnerRef, voucherRef),
		partnerRef,
		'Voucher expired',
		`${voucherRef} expired`,
		'Could not expire voucher'
	)
}

function* handleUpdateVoucherDatesRequest(
	action: PartnerAction<{ partnerRef: string; voucherRef: string; dates: VoucherDates }>
) {
	const { partnerRef, voucherRef, dates } = action.payload

	yield call(
		savePartner,
		() => PartnerService.updateVoucherDates(partnerRef, voucherRef, dates),
		partnerRef,
		'Dates updated',
		`${voucherRef} dates set to ${dates.start_at.slice(0, 10)} → ${dates.end_at.slice(0, 10)}`,
		'Could not update dates'
	)
}

function* handleTopUpVoucherStockRequest(
	action: PartnerAction<{ partnerRef: string; voucherRef: string; amount: number }>
) {
	const { partnerRef, voucherRef, amount } = action.payload

	yield call(
		savePartner,
		() => PartnerService.topUpVoucherStock(partnerRef, voucherRef, amount),
		partnerRef,
		'Stock topped up',
		`${voucherRef} stock topped up by ${amount.toLocaleString('en-US')}`,
		'Could not top up stock'
	)
}

function* handleDownloadStockReportRequest(
	action: PartnerAction<{ partnerRef: string; partnerName: string }>
) {
	const { partnerRef, partnerName } = action.payload
	const errorTitle = 'Could not download stock report'

	try {
		const response: StockReportApiResponse = yield call(
			PartnerService.getStockReport,
			partnerRef
		)

		if (!response.success) {
			yield put(
				addSystemNotification({
					type: 'error',
					title: errorTitle,
					message: response.message ?? 'Please try again.',
				})
			)
			return
		}

		if (response.rows.length === 0) {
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
			Reports.toStockReportCsv(response.rows),
			Reports.stockReportFilename(partnerName)
		)
	} catch {
		yield put(
			addSystemNotification({
				type: 'error',
				title: errorTitle,
				message: 'Please try again.',
			})
		)
	} finally {
		yield put(downloadStockReportDone())
	}
}

function* handlePersistChangeLog() {
	const changeLog: ChangeLogEntry[] = yield select((state: RootState) => state.partners.changeLog)
	yield call(setStoredChangeLog, changeLog)
}

export function* partnerSaga() {
	yield takeLatest(PARTNER_ACTIONS.FETCH_PARTNERS_REQUEST, handleFetchPartnersRequest)
	yield takeLatest(PARTNER_ACTIONS.CREATE_PARTNER_REQUEST, handleCreatePartnerRequest)
	yield takeLatest(PARTNER_ACTIONS.DELETE_PARTNER_REQUEST, handleDeletePartnerRequest)
	yield takeLatest(
		PARTNER_ACTIONS.UPDATE_PARTNER_SETTINGS_REQUEST,
		handleUpdatePartnerSettingsRequest
	)
	yield takeEvery(PARTNER_ACTIONS.CREATE_TEMPLATE_REQUEST, handleCreateTemplateRequest)
	yield takeEvery(PARTNER_ACTIONS.UPDATE_TEMPLATE_REQUEST, handleUpdateTemplateRequest)
	yield takeEvery(PARTNER_ACTIONS.DELETE_TEMPLATE_REQUEST, handleDeleteTemplateRequest)
	yield takeEvery(PARTNER_ACTIONS.CREATE_VOUCHER_REQUEST, handleCreateVoucherRequest)
	yield takeEvery(PARTNER_ACTIONS.CREATE_ALLOCATION_REQUEST, handleCreateAllocationRequest)
	yield takeEvery(PARTNER_ACTIONS.EXPIRE_VOUCHER_REQUEST, handleExpireVoucherRequest)
	yield takeEvery(PARTNER_ACTIONS.UPDATE_VOUCHER_DATES_REQUEST, handleUpdateVoucherDatesRequest)
	yield takeEvery(PARTNER_ACTIONS.TOP_UP_VOUCHER_STOCK_REQUEST, handleTopUpVoucherStockRequest)
	yield takeLatest(
		PARTNER_ACTIONS.DOWNLOAD_STOCK_REPORT_REQUEST,
		handleDownloadStockReportRequest
	)
	yield takeEvery(PARTNER_ACTIONS.ADD_CHANGE_LOG_ENTRY, handlePersistChangeLog)
}
