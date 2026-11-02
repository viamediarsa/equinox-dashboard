import { apiGet, apiPost } from '../Api.handler'
import { isSampleMode } from '../Api.config'
import { ENDPOINTS, EQUINOX_ENDPOINTS, SUPPORT_CHANNEL } from '../Endpoints'
import { EquinoxMapper } from '../Equinox.mapper'
import type { EquinoxMutationResponse, EquinoxUserRewardsResponse } from '../Equinox.type'
import { toFailure } from './Service.helper'
import type {
	CustomerActionApiResponse,
	CustomerRewardsApiResponse,
} from '@/redux/types/Customer.type'

const runAction = async (
	request: () => Promise<EquinoxMutationResponse>
): Promise<CustomerActionApiResponse> => {
	try {
		const message = EquinoxMapper.toErrorMessage(await request())
		return message ? { success: false, message } : { success: true }
	} catch (error) {
		return toFailure(error)
	}
}

export class CustomerService {
	static searchRewards = async (
		msisdn: string,
		partnerRef: string
	): Promise<CustomerRewardsApiResponse> => {
		if (isSampleMode()) {
			return apiGet<CustomerRewardsApiResponse>(ENDPOINTS.CUSTOMER_REWARDS(msisdn), {
				params: { partner: partnerRef },
			})
		}

		try {
			const response = await apiGet<EquinoxUserRewardsResponse>(
				EQUINOX_ENDPOINTS.USER_PARTNER_REWARDS(partnerRef, msisdn)
			)

			return { success: true, rewards: EquinoxMapper.toCustomerRewards(response, partnerRef) }
		} catch (error) {
			return toFailure(error)
		}
	}

	static awardReward = async (
		msisdn: string,
		partnerRef: string,
		voucherRef: string
	): Promise<CustomerActionApiResponse> => {
		const body = { type: voucherRef, partner: partnerRef, channel: SUPPORT_CHANNEL }

		return isSampleMode()
			? apiPost<CustomerActionApiResponse>(ENDPOINTS.CUSTOMER_REWARDS(msisdn), body)
			: runAction(() =>
					apiPost<EquinoxMutationResponse>(EQUINOX_ENDPOINTS.USER_REWARDS(msisdn), body)
				)
	}

	static resendSms = async (
		msisdn: string,
		rewardRef: string
	): Promise<CustomerActionApiResponse> => {
		const body = { channel: SUPPORT_CHANNEL }

		return isSampleMode()
			? apiPost<CustomerActionApiResponse>(
					ENDPOINTS.CUSTOMER_RESEND_SMS(msisdn, rewardRef),
					body
				)
			: runAction(() =>
					apiPost<EquinoxMutationResponse>(
						EQUINOX_ENDPOINTS.USER_RESEND_SMS(msisdn, rewardRef),
						body
					)
				)
	}
}
