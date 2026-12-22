import type {
	CreateAllocationPayload,
	CreatePartnerPayload,
	CreateVoucherPayload,
	Partner,
	PartnerSettings,
	TemplatePayload,
	VoucherDates,
} from '@/redux/types/Partner.type'

export const PARTNER_ACTIONS = {
	FETCH_PARTNERS_REQUEST: '[PARTNER] - FETCH_PARTNERS_REQUEST',
	FETCH_PARTNERS_SUCCESS: '[PARTNER] - FETCH_PARTNERS_SUCCESS',
	FETCH_PARTNERS_FAILURE: '[PARTNER] - FETCH_PARTNERS_FAILURE',

	CREATE_PARTNER_REQUEST: '[PARTNER] - CREATE_PARTNER_REQUEST',
	DELETE_PARTNER_REQUEST: '[PARTNER] - DELETE_PARTNER_REQUEST',
	UPDATE_PARTNER_SETTINGS_REQUEST: '[PARTNER] - UPDATE_PARTNER_SETTINGS_REQUEST',
	CREATE_TEMPLATE_REQUEST: '[PARTNER] - CREATE_TEMPLATE_REQUEST',
	UPDATE_TEMPLATE_REQUEST: '[PARTNER] - UPDATE_TEMPLATE_REQUEST',
	DELETE_TEMPLATE_REQUEST: '[PARTNER] - DELETE_TEMPLATE_REQUEST',
	CREATE_VOUCHER_REQUEST: '[PARTNER] - CREATE_VOUCHER_REQUEST',
	CREATE_ALLOCATION_REQUEST: '[PARTNER] - CREATE_ALLOCATION_REQUEST',
	EXPIRE_VOUCHER_REQUEST: '[PARTNER] - EXPIRE_VOUCHER_REQUEST',
	UPDATE_VOUCHER_DATES_REQUEST: '[PARTNER] - UPDATE_VOUCHER_DATES_REQUEST',
	TOP_UP_VOUCHER_STOCK_REQUEST: '[PARTNER] - TOP_UP_VOUCHER_STOCK_REQUEST',

	DOWNLOAD_STOCK_REPORT_REQUEST: '[PARTNER] - DOWNLOAD_STOCK_REPORT_REQUEST',
	DOWNLOAD_STOCK_REPORT_DONE: '[PARTNER] - DOWNLOAD_STOCK_REPORT_DONE',

	SAVE_PARTNER_SUCCESS: '[PARTNER] - SAVE_PARTNER_SUCCESS',
	REMOVE_PARTNER_SUCCESS: '[PARTNER] - REMOVE_PARTNER_SUCCESS',
	SAVE_PARTNER_FAILURE: '[PARTNER] - SAVE_PARTNER_FAILURE',
} as const

export const fetchPartnersRequest = () => ({
	type: PARTNER_ACTIONS.FETCH_PARTNERS_REQUEST,
})

export const fetchPartnersSuccess = (partners: Partner[]) => ({
	type: PARTNER_ACTIONS.FETCH_PARTNERS_SUCCESS,
	payload: partners,
})

export const fetchPartnersFailure = (error: string) => ({
	type: PARTNER_ACTIONS.FETCH_PARTNERS_FAILURE,
	payload: { error },
})

export const createPartnerRequest = (partner: CreatePartnerPayload) => ({
	type: PARTNER_ACTIONS.CREATE_PARTNER_REQUEST,
	payload: partner,
})

export const deletePartnerRequest = (partnerRef: string) => ({
	type: PARTNER_ACTIONS.DELETE_PARTNER_REQUEST,
	payload: { partnerRef },
})

export const updatePartnerSettingsRequest = (partnerRef: string, settings: PartnerSettings) => ({
	type: PARTNER_ACTIONS.UPDATE_PARTNER_SETTINGS_REQUEST,
	payload: { partnerRef, settings },
})

export const createTemplateRequest = (partnerRef: string, template: TemplatePayload) => ({
	type: PARTNER_ACTIONS.CREATE_TEMPLATE_REQUEST,
	payload: { partnerRef, template },
})

export const updateTemplateRequest = (
	partnerRef: string,
	templateRef: string,
	template: TemplatePayload
) => ({
	type: PARTNER_ACTIONS.UPDATE_TEMPLATE_REQUEST,
	payload: { partnerRef, templateRef, template },
})

export const deleteTemplateRequest = (partnerRef: string, templateRef: string) => ({
	type: PARTNER_ACTIONS.DELETE_TEMPLATE_REQUEST,
	payload: { partnerRef, templateRef },
})

export const createVoucherRequest = (partnerRef: string, voucher: CreateVoucherPayload) => ({
	type: PARTNER_ACTIONS.CREATE_VOUCHER_REQUEST,
	payload: { partnerRef, voucher },
})

export const createAllocationRequest = (
	partnerRef: string,
	voucherRef: string,
	allocation: CreateAllocationPayload
) => ({
	type: PARTNER_ACTIONS.CREATE_ALLOCATION_REQUEST,
	payload: { partnerRef, voucherRef, allocation },
})

export const expireVoucherRequest = (partnerRef: string, voucherRef: string) => ({
	type: PARTNER_ACTIONS.EXPIRE_VOUCHER_REQUEST,
	payload: { partnerRef, voucherRef },
})

export const updateVoucherDatesRequest = (
	partnerRef: string,
	voucherRef: string,
	dates: VoucherDates
) => ({
	type: PARTNER_ACTIONS.UPDATE_VOUCHER_DATES_REQUEST,
	payload: { partnerRef, voucherRef, dates },
})

export const topUpVoucherStockRequest = (
	partnerRef: string,
	voucherRef: string,
	amount: number
) => ({
	type: PARTNER_ACTIONS.TOP_UP_VOUCHER_STOCK_REQUEST,
	payload: { partnerRef, voucherRef, amount },
})

export const downloadStockReportRequest = (partnerRef: string, partnerName: string) => ({
	type: PARTNER_ACTIONS.DOWNLOAD_STOCK_REPORT_REQUEST,
	payload: { partnerRef, partnerName },
})

export const downloadStockReportDone = () => ({
	type: PARTNER_ACTIONS.DOWNLOAD_STOCK_REPORT_DONE,
})

export const savePartnerSuccess = (partner: Partner) => ({
	type: PARTNER_ACTIONS.SAVE_PARTNER_SUCCESS,
	payload: partner,
})

export const removePartnerSuccess = (partnerRef: string) => ({
	type: PARTNER_ACTIONS.REMOVE_PARTNER_SUCCESS,
	payload: { partnerRef },
})

export const savePartnerFailure = (error: string) => ({
	type: PARTNER_ACTIONS.SAVE_PARTNER_FAILURE,
	payload: { error },
})

export type PartnerAction =
	| ReturnType<typeof fetchPartnersRequest>
	| ReturnType<typeof fetchPartnersSuccess>
	| ReturnType<typeof fetchPartnersFailure>
	| ReturnType<typeof createPartnerRequest>
	| ReturnType<typeof deletePartnerRequest>
	| ReturnType<typeof updatePartnerSettingsRequest>
	| ReturnType<typeof createTemplateRequest>
	| ReturnType<typeof updateTemplateRequest>
	| ReturnType<typeof deleteTemplateRequest>
	| ReturnType<typeof createVoucherRequest>
	| ReturnType<typeof createAllocationRequest>
	| ReturnType<typeof expireVoucherRequest>
	| ReturnType<typeof updateVoucherDatesRequest>
	| ReturnType<typeof topUpVoucherStockRequest>
	| ReturnType<typeof downloadStockReportRequest>
	| ReturnType<typeof downloadStockReportDone>
	| ReturnType<typeof savePartnerSuccess>
	| ReturnType<typeof removePartnerSuccess>
	| ReturnType<typeof savePartnerFailure>
