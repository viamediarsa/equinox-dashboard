import { apiGet, apiPost } from '../Api.handler'
import { isSampleMode } from '../Api.config'
import { ENDPOINTS, EQUINOX_ENDPOINTS, SUPPORT_CHANNEL } from '../Endpoints'
import { EquinoxMapper } from '../Equinox.mapper'
import type { EquinoxUserRewardsResponse } from '../Equinox.type'
import { toFailure, unsupported } from './Service.helper'
import type {
	CustomerActionApiResponse,
	CustomerRewardsApiResponse,
} from '@/redux/types/Customer.type'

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

		// The private API has no award route; only the partner API had one.
		return isSampleMode()
			? apiPost<CustomerActionApiResponse>(ENDPOINTS.CUSTOMER_REWARDS(msisdn), body)
			: unsupported('Awarding rewards')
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
			: unsupported('Resending SMSes')
	}
}
