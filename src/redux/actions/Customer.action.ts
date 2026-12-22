import type { CustomerReward } from '@/redux/types/Customer.type'

export const CUSTOMER_ACTIONS = {
	SEARCH_REWARDS_REQUEST: '[CUSTOMER] - SEARCH_REWARDS_REQUEST',
	SEARCH_REWARDS_SUCCESS: '[CUSTOMER] - SEARCH_REWARDS_SUCCESS',
	SEARCH_REWARDS_FAILURE: '[CUSTOMER] - SEARCH_REWARDS_FAILURE',

	AWARD_REWARD_REQUEST: '[CUSTOMER] - AWARD_REWARD_REQUEST',
	AWARD_REWARD_SUCCESS: '[CUSTOMER] - AWARD_REWARD_SUCCESS',
	AWARD_REWARD_FAILURE: '[CUSTOMER] - AWARD_REWARD_FAILURE',

	RESEND_SMS_REQUEST: '[CUSTOMER] - RESEND_SMS_REQUEST',
	CLEAR_SEARCH: '[CUSTOMER] - CLEAR_SEARCH',
} as const

export const searchRewardsRequest = (msisdn: string, partnerRef: string) => ({
	type: CUSTOMER_ACTIONS.SEARCH_REWARDS_REQUEST,
	payload: { msisdn, partnerRef },
})

export const searchRewardsSuccess = (rewards: CustomerReward[]) => ({
	type: CUSTOMER_ACTIONS.SEARCH_REWARDS_SUCCESS,
	payload: rewards,
})

export const searchRewardsFailure = (error: string) => ({
	type: CUSTOMER_ACTIONS.SEARCH_REWARDS_FAILURE,
	payload: { error },
})

export const awardRewardRequest = (msisdn: string, partnerRef: string, voucherRef: string) => ({
	type: CUSTOMER_ACTIONS.AWARD_REWARD_REQUEST,
	payload: { msisdn, partnerRef, voucherRef },
})

export const awardRewardSuccess = () => ({
	type: CUSTOMER_ACTIONS.AWARD_REWARD_SUCCESS,
})

export const awardRewardFailure = (error: string) => ({
	type: CUSTOMER_ACTIONS.AWARD_REWARD_FAILURE,
	payload: { error },
})

export const resendSmsRequest = (msisdn: string, rewardRef: string) => ({
	type: CUSTOMER_ACTIONS.RESEND_SMS_REQUEST,
	payload: { msisdn, rewardRef },
})

export const clearCustomerSearch = () => ({
	type: CUSTOMER_ACTIONS.CLEAR_SEARCH,
})

export type CustomerAction =
	| ReturnType<typeof searchRewardsRequest>
	| ReturnType<typeof searchRewardsSuccess>
	| ReturnType<typeof searchRewardsFailure>
	| ReturnType<typeof awardRewardRequest>
	| ReturnType<typeof awardRewardSuccess>
	| ReturnType<typeof awardRewardFailure>
	| ReturnType<typeof resendSmsRequest>
	| ReturnType<typeof clearCustomerSearch>
