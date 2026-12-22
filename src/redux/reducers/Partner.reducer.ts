import { PARTNER_ACTIONS, type PartnerAction } from '@/redux/actions/Partner.action'
import type { Partner, PartnersState } from '@/redux/types/Partner.type'

const initialState: PartnersState = {
	partners: null,
	isLoading: false,
	isSaving: false,
	isDownloadingReport: false,
	error: null,
}

const upsertPartner = (partners: Partner[] | null, partner: Partner): Partner[] => {
	const list = partners ?? []
	const exists = list.some(item => item.ref === partner.ref)

	return exists
		? list.map(item => (item.ref === partner.ref ? partner : item))
		: [...list, partner]
}

export const partnerReducer = (state = initialState, action: PartnerAction): PartnersState => {
	switch (action.type) {
		case PARTNER_ACTIONS.FETCH_PARTNERS_REQUEST:
			return { ...state, isLoading: true, error: null }

		case PARTNER_ACTIONS.FETCH_PARTNERS_SUCCESS:
			return { ...state, isLoading: false, partners: action.payload }

		case PARTNER_ACTIONS.FETCH_PARTNERS_FAILURE:
			return { ...state, isLoading: false, error: action.payload.error }

		case PARTNER_ACTIONS.CREATE_PARTNER_REQUEST:
		case PARTNER_ACTIONS.DELETE_PARTNER_REQUEST:
		case PARTNER_ACTIONS.UPDATE_PARTNER_SETTINGS_REQUEST:
		case PARTNER_ACTIONS.CREATE_TEMPLATE_REQUEST:
		case PARTNER_ACTIONS.UPDATE_TEMPLATE_REQUEST:
		case PARTNER_ACTIONS.DELETE_TEMPLATE_REQUEST:
		case PARTNER_ACTIONS.CREATE_VOUCHER_REQUEST:
		case PARTNER_ACTIONS.CREATE_ALLOCATION_REQUEST:
		case PARTNER_ACTIONS.EXPIRE_VOUCHER_REQUEST:
		case PARTNER_ACTIONS.UPDATE_VOUCHER_DATES_REQUEST:
		case PARTNER_ACTIONS.TOP_UP_VOUCHER_STOCK_REQUEST:
			return { ...state, isSaving: true, error: null }

		case PARTNER_ACTIONS.SAVE_PARTNER_SUCCESS:
			return {
				...state,
				isSaving: false,
				partners: upsertPartner(state.partners, action.payload),
			}

		case PARTNER_ACTIONS.REMOVE_PARTNER_SUCCESS:
			return {
				...state,
				isSaving: false,
				partners: (state.partners ?? []).filter(
					partner => partner.ref !== action.payload.partnerRef
				),
			}

		case PARTNER_ACTIONS.SAVE_PARTNER_FAILURE:
			return { ...state, isSaving: false, error: action.payload.error }

		case PARTNER_ACTIONS.DOWNLOAD_STOCK_REPORT_REQUEST:
			return { ...state, isDownloadingReport: true }

		case PARTNER_ACTIONS.DOWNLOAD_STOCK_REPORT_DONE:
			return { ...state, isDownloadingReport: false }

		default:
			return state
	}
}
