import { addDays } from 'date-fns'
import { apiDelete, apiGet, apiPost, apiPut } from '../Api.handler'
import { isSampleMode } from '../Api.config'
import { ENDPOINTS, EQUINOX_ENDPOINTS } from '../Endpoints'
import { EquinoxMapper } from '../Equinox.mapper'
import type {
	EquinoxAllocationStockResponse,
	EquinoxMutationResponse,
	EquinoxNewTypeResponse,
	EquinoxPartnerResponse,
	EquinoxPartnersResponse,
	EquinoxProvisionErrorsResponse,
	EquinoxTypeDetailResponse,
} from '../Equinox.type'
import { mapWithConcurrency, toFailure, unsupported } from './Service.helper'
import { Health } from '@/utils/Health'
import type {
	CreateAllocationPayload,
	CreatePartnerPayload,
	CreateVoucherPayload,
	DeletePartnerApiResponse,
	Partner,
	PartnerApiResponse,
	PartnerSettings,
	PartnersApiResponse,
	StockReportApiResponse,
	TemplatePayload,
	VoucherDates,
} from '@/redux/types/Partner.type'

const REQUEST_CONCURRENCY = 6
const VOUCHER_VALUE_UNIT = 'zar'
const TOP_UP_DEFAULT_DAYS = 90

// Failed provisions only add alerts, so a failing request must not stop the partner loading.
const fetchProvisionErrors = async (partnerRef: string): Promise<Record<string, number>> => {
	try {
		const response = await apiGet<EquinoxProvisionErrorsResponse>(
			EQUINOX_ENDPOINTS.PROVISION_ERRORS(partnerRef)
		)
		return EquinoxMapper.countProvisionErrors(response.rewards ?? [])
	} catch {
		return {}
	}
}

const fetchPartner = async (partnerRef: string): Promise<Partner> => {
	const [response, provisionErrors] = await Promise.all([
		apiGet<EquinoxPartnerResponse>(EQUINOX_ENDPOINTS.PARTNER(partnerRef)),
		fetchProvisionErrors(partnerRef),
	])

	const typeRefs = (response.rewards?.categories ?? [])
		.flatMap(category => category.typeGroups ?? [])
		.flatMap(typeGroup => typeGroup.types ?? [])
		.map(type => type.ref)

	// Costs, validity, campaign and allocations only come from the per-type endpoint.
	const details = await mapWithConcurrency(typeRefs, REQUEST_CONCURRENCY, typeRef =>
		apiGet<EquinoxTypeDetailResponse>(EQUINOX_ENDPOINTS.TYPE(partnerRef, typeRef))
	)

	const typeDetails = Object.fromEntries(
		typeRefs.flatMap((typeRef, index) => {
			const result = details[index]
			return result.status === 'fulfilled' ? [[typeRef, result.value]] : []
		})
	)

	return EquinoxMapper.toPartner(response, typeDetails, provisionErrors)
}

// Runs a mutation on the Equinox API, then reloads the partner so the store gets fresh data.
const mutateAndRefetch = async (
	partnerRef: string,
	request: () => Promise<EquinoxMutationResponse>
): Promise<PartnerApiResponse> => {
	try {
		const message = EquinoxMapper.toErrorMessage(await request())
		if (message) return { success: false, message }

		return { success: true, partner: await fetchPartner(partnerRef) }
	} catch (error) {
		return toFailure(error)
	}
}

const createAllocation = (
	partnerRef: string,
	voucherRef: string,
	allocation: CreateAllocationPayload
) =>
	mutateAndRefetch(partnerRef, () =>
		apiPost<EquinoxMutationResponse>(EQUINOX_ENDPOINTS.ALLOCATIONS(partnerRef), {
			typeRef: voucherRef,
			startAt: allocation.start_at,
			endAt: allocation.end_at,
			unlimited: allocation.available === null,
			available: allocation.available === null ? '' : String(allocation.available),
			autoProvision: true,
		})
	)

export class PartnerService {
	static getPartners = async (): Promise<PartnersApiResponse> => {
		if (isSampleMode()) return apiGet<PartnersApiResponse>(ENDPOINTS.PARTNERS())

		try {
			// The server already limits this list to its tenant partner, if it has one.
			const response = await apiGet<EquinoxPartnersResponse>(EQUINOX_ENDPOINTS.PARTNERS())
			const refs = (response.partners ?? []).map(item => item.partner.ref)

			const results = await mapWithConcurrency(refs, REQUEST_CONCURRENCY, fetchPartner)
			const partners = results.flatMap(result =>
				result.status === 'fulfilled' ? [result.value] : []
			)

			if (refs.length > 0 && partners.length === 0) return { success: false }
			return { success: true, partners }
		} catch {
			return { success: false }
		}
	}

	static createPartner = async (partner: CreatePartnerPayload): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiPost<PartnerApiResponse, CreatePartnerPayload>(ENDPOINTS.PARTNERS(), partner)
			: unsupported('Creating partners')

	static deletePartner = async (partnerRef: string): Promise<DeletePartnerApiResponse> =>
		isSampleMode()
			? apiDelete<DeletePartnerApiResponse>(ENDPOINTS.PARTNER(partnerRef))
			: { success: false }

	static updateSettings = async (
		partnerRef: string,
		settings: PartnerSettings
	): Promise<PartnerApiResponse> => {
		if (isSampleMode()) {
			return apiPut<PartnerApiResponse, PartnerSettings>(
				ENDPOINTS.PARTNER_SETTINGS(partnerRef),
				settings
			)
		}

		return mutateAndRefetch(partnerRef, async () => {
			const { partner } = await apiGet<EquinoxPartnerResponse>(
				EQUINOX_ENDPOINTS.PARTNER(partnerRef)
			)

			return apiPut<EquinoxMutationResponse>(
				EQUINOX_ENDPOINTS.PARTNER(partnerRef),
				EquinoxMapper.fromPartnerSettings(partner, settings)
			)
		})
	}

	static createTemplate = async (
		partnerRef: string,
		template: TemplatePayload
	): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiPost<PartnerApiResponse, TemplatePayload>(
					ENDPOINTS.PARTNER_TEMPLATES(partnerRef),
					template
				)
			: mutateAndRefetch(partnerRef, () =>
					apiPost<EquinoxMutationResponse>(EQUINOX_ENDPOINTS.TEMPLATES(partnerRef), {
						parent: 'PARTNER',
						parentRef: partnerRef,
						type: template.type,
						value: template.value,
					})
				)

	static updateTemplate = async (
		partnerRef: string,
		templateRef: string,
		template: TemplatePayload
	): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiPut<PartnerApiResponse, TemplatePayload>(
					ENDPOINTS.PARTNER_TEMPLATE(partnerRef, templateRef),
					template
				)
			: mutateAndRefetch(partnerRef, () =>
					apiPut<EquinoxMutationResponse>(
						EQUINOX_ENDPOINTS.TEMPLATE(partnerRef, templateRef),
						{
							parent: 'PARTNER',
							parentRef: partnerRef,
							type: template.type,
							value: template.value,
						}
					)
				)

	static deleteTemplate = async (
		partnerRef: string,
		templateRef: string
	): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiDelete<PartnerApiResponse>(ENDPOINTS.PARTNER_TEMPLATE(partnerRef, templateRef))
			: mutateAndRefetch(partnerRef, () =>
					apiDelete<EquinoxMutationResponse>(
						EQUINOX_ENDPOINTS.TEMPLATE(partnerRef, templateRef)
					)
				)

	static createVoucher = async (
		partnerRef: string,
		voucher: CreateVoucherPayload
	): Promise<PartnerApiResponse> => {
		if (isSampleMode()) {
			return apiPost<PartnerApiResponse, CreateVoucherPayload>(
				ENDPOINTS.PARTNER_VOUCHERS(partnerRef),
				voucher
			)
		}

		return mutateAndRefetch(partnerRef, async () => {
			// Equinox names a new type's partner properties after a key like `<base>[value]`.
			const template = await apiGet<EquinoxNewTypeResponse>(
				EQUINOX_ENDPOINTS.NEW_TYPE(partnerRef, voucher.group_id)
			)
			const baseName = template.properties?.[0]?.name.split('[')[0]

			if (!baseName) {
				return {
					response: { status: 422, message: 'This voucher group has no type template.' },
				}
			}

			return apiPost<EquinoxMutationResponse>(EQUINOX_ENDPOINTS.TYPES(partnerRef), {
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
		})
	}

	static createAllocation = async (
		partnerRef: string,
		voucherRef: string,
		allocation: CreateAllocationPayload
	): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiPost<PartnerApiResponse, CreateAllocationPayload>(
					ENDPOINTS.VOUCHER_ALLOCATIONS(partnerRef, voucherRef),
					allocation
				)
			: createAllocation(partnerRef, voucherRef, allocation)

	static expireVoucher = async (
		partnerRef: string,
		voucherRef: string
	): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiPost<PartnerApiResponse>(ENDPOINTS.VOUCHER_EXPIRE(partnerRef, voucherRef))
			: unsupported('Expiring vouchers')

	static updateVoucherDates = async (
		partnerRef: string,
		voucherRef: string,
		dates: VoucherDates
	): Promise<PartnerApiResponse> =>
		isSampleMode()
			? apiPut<PartnerApiResponse, VoucherDates>(
					ENDPOINTS.VOUCHER_DATES(partnerRef, voucherRef),
					dates
				)
			: unsupported('Changing voucher dates')

	static getStockReport = async (partnerRef: string): Promise<StockReportApiResponse> => {
		if (isSampleMode()) {
			return apiGet<StockReportApiResponse>(ENDPOINTS.STOCK_REPORT(partnerRef))
		}

		try {
			const response = await apiGet<EquinoxAllocationStockResponse>(
				EQUINOX_ENDPOINTS.ALLOCATION_STOCK_REPORT(partnerRef),
				{ params: { onlyActiveAllocations: true } }
			)

			return {
				success: true,
				rows: (response.report ?? []).map(EquinoxMapper.toStockReportRow),
			}
		} catch (error) {
			return toFailure(error)
		}
	}

	// Equinox has no stock top-up, so a top-up is a new allocation running to the voucher's end.
	static topUpVoucherStock = async (
		partnerRef: string,
		voucherRef: string,
		amount: number
	): Promise<PartnerApiResponse> => {
		if (isSampleMode()) {
			return apiPost<PartnerApiResponse, { amount: number }>(
				ENDPOINTS.VOUCHER_STOCK(partnerRef, voucherRef),
				{ amount }
			)
		}

		try {
			const partner = await fetchPartner(partnerRef)
			const voucher = Health.getVouchers(partner).find(item => item.ref === voucherRef)
			const now = new Date()
			const endAt =
				voucher?.end_at && new Date(voucher.end_at) > now
					? voucher.end_at
					: addDays(now, TOP_UP_DEFAULT_DAYS).toISOString()

			return createAllocation(partnerRef, voucherRef, {
				start_at: now.toISOString(),
				end_at: endAt,
				available: amount,
			})
		} catch (error) {
			return toFailure(error)
		}
	}
}
