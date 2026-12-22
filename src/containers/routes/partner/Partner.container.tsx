import { useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import Partner from '@/components/routes/partner/Partner.component'
import PartnerNotFound from '@/components/routes/partner/PartnerNotFound.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { deletePartnerRequest } from '@/redux/actions/Partner.action'
import { Health } from '@/utils/Health'
import { buildPartnerKpis, isPartnerTab, partnerTabs, type PartnerTabId } from './Partner.helper'
import PartnerOverviewContainer from '@/containers/routes/partner/overview/PartnerOverview.container'
import PartnerVouchersContainer from '@/containers/routes/partner/vouchers/PartnerVouchers.container'
import PartnerSettingsContainer from '@/containers/routes/partner/settings/PartnerSettings.container'
import PartnerTemplatesContainer from '@/containers/routes/partner/templates/PartnerTemplates.container'

function PartnerContainer() {
	const dispatch = useAppDispatch()
	const { partnerRef = '' } = useParams()
	const [searchParams, setSearchParams] = useSearchParams()

	const partners = useAppSelector(state => state.partners.partners)
	const changeLog = useAppSelector(state => state.changeLog.entries)
	const thresholds = useAppSelector(state => state.settings.thresholds)

	const [isDeleteOpen, setIsDeleteOpen] = useState(false)

	const partner = partners?.find(item => item.ref === partnerRef) ?? null
	const tabParam = searchParams.get('tab')
	const activeTab: PartnerTabId = isPartnerTab(tabParam) ? tabParam : 'overview'

	const issues = useMemo(
		() => (partner ? Health.getPartnerIssues(partner, thresholds) : []),
		[partner, thresholds]
	)

	const partnerChangeLog = useMemo(
		() => changeLog.filter(entry => entry.partner_ref === partnerRef),
		[changeLog, partnerRef]
	)

	const handleOnTabChange = (tab: PartnerTabId) => {
		setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true })
	}

	const handleOnConfirmDelete = () => {
		dispatch(deletePartnerRequest(partnerRef))
		setIsDeleteOpen(false)
	}

	if (!partner) {
		return <PartnerNotFound isLoading={partners === null} partnerRef={partnerRef} />
	}

	const voucherCount = Health.getVouchers(partner).length

	return (
		<>
			<Partner
				name={partner.name}
				meta={`${partner.ref} · ${partner.currency} · ${voucherCount} voucher types`}
				status={Health.getPartnerStatus(partner, issues)}
				issueSummary={issues
					.filter(issue => issue.severity === 'critical')
					.concat(issues.filter(issue => issue.severity === 'warning'))
					.slice(0, 2)
					.map(issue => `${issue.voucher_name}: ${issue.message}`)
					.join(' · ')}
				kpis={buildPartnerKpis(partner)}
				tabs={partnerTabs}
				activeTab={activeTab}
				changeLog={partnerChangeLog}
				isDeleteOpen={isDeleteOpen}
				onTabChange={handleOnTabChange}
				onDeleteOpenChange={setIsDeleteOpen}
				onConfirmDelete={handleOnConfirmDelete}
			>
				{activeTab === 'overview' && (
					<PartnerOverviewContainer partner={partner} issues={issues} />
				)}
				{activeTab === 'vouchers' && (
					<PartnerVouchersContainer partner={partner} issues={issues} />
				)}
				{activeTab === 'settings' && <PartnerSettingsContainer partner={partner} />}
				{activeTab === 'templates' && <PartnerTemplatesContainer partner={partner} />}
			</Partner>
		</>
	)
}

export default PartnerContainer
