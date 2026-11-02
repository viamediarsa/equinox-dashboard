import { useSearchParams } from 'react-router'
import { useAppSelector } from './useAppSelector'

// Pages scoped to one partner keep the choice in the URL (?partner=ref) so it survives reloads.
export const useSelectedPartner = () => {
	const [searchParams, setSearchParams] = useSearchParams()
	const partners = useAppSelector(state => state.partners.partners)

	const requestedRef = searchParams.get('partner')
	const partner = partners?.find(item => item.ref === requestedRef) ?? partners?.[0] ?? null

	const setPartnerRef = (partnerRef: string) => {
		setSearchParams(
			params => {
				params.set('partner', partnerRef)
				return params
			},
			{ replace: true }
		)
	}

	return {
		partners: partners ?? [],
		isLoading: partners === null,
		partner,
		setPartnerRef,
	}
}
