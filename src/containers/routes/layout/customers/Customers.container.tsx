import React, { useEffect, useState } from 'react'
import Customers from '@/components/routes/layout/customers/Customers.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useSelectedPartner } from '@/hooks/useSelectedPartner'
import { useListFilter } from '@/hooks/useListFilter'
import type { CustomerReward } from '@/redux/types/Customer.type'
import {
	awardRewardRequest,
	clearCustomerSearch,
	resendSmsRequest,
	searchRewardsRequest,
} from '@/redux/actions/Customer.action'
import {
	REWARD_STATUS_OPTIONS,
	getAwardableVouchers,
	isValidMsisdn,
	normalizeMsisdn,
	rewardDetailRows,
	rewardSearchText,
} from './Customers.helper'

// Stable empty list, so the filter hook doesn't recompute before a search.
const NO_REWARDS: CustomerReward[] = []

function CustomersContainer() {
	const dispatch = useAppDispatch()
	const { partners, partner, setPartnerRef } = useSelectedPartner()

	const customer = useAppSelector(state => state.customer)

	const [msisdnInput, setMsisdnInput] = useState(customer.msisdn ?? '')
	const [inputError, setInputError] = useState<string | null>(null)
	const [isAwardOpen, setIsAwardOpen] = useState(false)
	const [selectedVoucherRef, setSelectedVoucherRef] = useState<string | null>(null)
	const [detailRef, setDetailRef] = useState<string | null>(null)

	const hasSearched = customer.rewards !== null
	const searchedForPartner = hasSearched && customer.partnerRef === partner?.ref

	// A lookup belongs to one partner; switching partner re-runs it for the same number.
	useEffect(() => {
		if (hasSearched && customer.msisdn && partner && customer.partnerRef !== partner.ref) {
			dispatch(searchRewardsRequest(customer.msisdn, partner.ref))
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [partner?.ref])

	const readMsisdn = (): string | null => {
		const msisdn = normalizeMsisdn(msisdnInput)

		if (!isValidMsisdn(msisdn)) {
			setInputError('Enter a South African mobile number, e.g. 082 123 4567.')
			return null
		}

		return msisdn
	}

	const handleOnSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const msisdn = readMsisdn()
		if (!msisdn || !partner) return

		dispatch(searchRewardsRequest(msisdn, partner.ref))
	}

	const handleOnAwardClick = () => {
		if (!readMsisdn()) return

		setSelectedVoucherRef(null)
		setIsAwardOpen(true)
	}

	const handleOnConfirmAward = () => {
		const msisdn = readMsisdn()
		if (!msisdn || !partner || !selectedVoucherRef) return

		dispatch(awardRewardRequest(msisdn, partner.ref, selectedVoucherRef))
		setIsAwardOpen(false)
	}

	const handleOnClearClick = () => {
		setMsisdnInput('')
		setInputError(null)
		dispatch(clearCustomerSearch())
	}

	const handleOnResendClick = (rewardRef: string) => {
		if (customer.msisdn) dispatch(resendSmsRequest(customer.msisdn, rewardRef))
	}

	const detailReward = customer.rewards?.find(reward => reward.ref === detailRef) ?? null

	const shownRewards = searchedForPartner ? customer.rewards : null
	const rewardList = useListFilter(shownRewards ?? NO_REWARDS, {
		searchText: rewardSearchText,
		matchesFilter: (reward, status) => reward.status === status,
	})

	return (
		<>
			<Customers
				partners={partners}
				partnerRef={partner?.ref ?? null}
				partnerName={partner?.name ?? ''}
				msisdnInput={msisdnInput}
				inputError={inputError}
				searchedMsisdn={searchedForPartner ? customer.msisdn : null}
				rewards={shownRewards}
				rewardList={rewardList}
				rewardStatusOptions={REWARD_STATUS_OPTIONS}
				isLoading={customer.isLoading}
				isAwarding={customer.isAwarding}
				awardDialog={{
					open: isAwardOpen,
					msisdn: normalizeMsisdn(msisdnInput),
					vouchers: getAwardableVouchers(partner),
					selectedRef: selectedVoucherRef,
				}}
				detail={
					detailReward
						? {
								title: detailReward.properties.description,
								rows: rewardDetailRows(detailReward),
							}
						: null
				}
				onPartnerChange={setPartnerRef}
				onMsisdnChange={value => {
					setMsisdnInput(value)
					setInputError(null)
				}}
				onSearchSubmit={handleOnSearchSubmit}
				onAwardClick={handleOnAwardClick}
				onClearClick={handleOnClearClick}
				onResendClick={handleOnResendClick}
				onRewardClick={setDetailRef}
				onDetailOpenChange={open => !open && setDetailRef(null)}
				onAwardOpenChange={setIsAwardOpen}
				onVoucherSelect={setSelectedVoucherRef}
				onConfirmAward={handleOnConfirmAward}
			/>
		</>
	)
}

export default CustomersContainer
