import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import PartnerVouchers from '@/components/routes/layout/partner/vouchers/PartnerVouchers.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { ALL_FILTER } from '@/hooks/useListFilter'
import {
	createAllocationRequest,
	createVoucherRequest,
	downloadStockReportRequest,
	expireVoucherRequest,
	topUpVoucherStockRequest,
	updateVoucherDatesRequest,
} from '@/redux/actions/Partner.action'
import { fetchCampaignsRequest } from '@/redux/actions/Campaign.action'
import type { Issue } from '@/redux/types/Alert.type'
import type { Partner } from '@/redux/types/Partner.type'
import type {
	VoucherForm,
	VoucherFormErrors,
} from '@/components/shared/create-voucher-dialog/CreateVoucherDialog.component'
import type { AllocationForm } from '@/components/shared/voucher-details-sheet/VoucherDetailsSheet.component'
import { Health } from '@/utils/Health'
import { Reports } from '@/utils/Reports'
import { Utils } from '@/utils/Utils'
import {
	VOUCHER_HEALTH_OPTIONS,
	buildVoucherCsv,
	buildVoucherGroups,
	countVouchers,
	filterVoucherGroups,
	emptyAllocationForm,
	emptyVoucherForm,
	parseVoucherForm,
	validateAllocationForm,
	voucherCsvFilename,
} from './PartnerVouchers.helper'

type PartnerVouchersContainerProps = {
	partner: Partner
	issues: Issue[]
}

function PartnerVouchersContainer({ partner, issues }: PartnerVouchersContainerProps) {
	const dispatch = useAppDispatch()

	const thresholds = useAppSelector(state => state.settings.thresholds)
	const isSaving = useAppSelector(state => state.partners.isSaving)
	const isDownloadingReport = useAppSelector(state => state.partners.isDownloadingReport)
	const campaigns = useAppSelector(state => state.campaigns.byPartner[partner.ref])

	const [isHidingEmptyGroups, setIsHidingEmptyGroups] = useState(false)
	// "View" on an alert links here with `?voucher=<ref>`, which starts the search on that voucher.
	const [searchParams, setSearchParams] = useSearchParams()
	const voucherParam = searchParams.get('voucher') ?? ''
	const [search, setSearch] = useState(voucherParam)
	const [healthFilter, setHealthFilter] = useState(ALL_FILTER)
	// Groups start collapsed, and open while searching or filtering; these ids are the groups
	// the user flipped from that default.
	const [toggledGroupIds, setToggledGroupIds] = useState<string[]>([])
	const [expiringRef, setExpiringRef] = useState<string | null>(null)
	const [datesRef, setDatesRef] = useState<string | null>(null)
	const [startDate, setStartDate] = useState('')
	const [endDate, setEndDate] = useState('')
	const [datesError, setDatesError] = useState<string | null>(null)
	const [stockRef, setStockRef] = useState<string | null>(null)
	const [stockAmount, setStockAmount] = useState('')
	const [stockError, setStockError] = useState<string | null>(null)
	const [isCreateOpen, setIsCreateOpen] = useState(false)
	const [voucherForm, setVoucherForm] = useState<VoucherForm>(() => emptyVoucherForm('', ''))
	const [voucherErrors, setVoucherErrors] = useState<VoucherFormErrors>({})
	const [detailsRef, setDetailsRef] = useState<string | null>(null)
	const [isAllocationFormOpen, setIsAllocationFormOpen] = useState(false)
	const [allocationForm, setAllocationForm] = useState<AllocationForm>(emptyAllocationForm)
	const [allocationError, setAllocationError] = useState<string | null>(null)

	useEffect(() => {
		if (!voucherParam) return
		setSearch(voucherParam)
		setHealthFilter(ALL_FILTER)
		setToggledGroupIds([])
	}, [voucherParam])

	useEffect(() => {
		if (!campaigns) dispatch(fetchCampaignsRequest(partner.ref))
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [partner.ref])

	const groups = useMemo(() => buildVoucherGroups(partner, issues), [partner, issues])
	const isFiltering = search.trim() !== '' || healthFilter !== ALL_FILTER
	const visibleGroups = useMemo(
		() =>
			filterVoucherGroups(
				isHidingEmptyGroups ? groups.filter(group => group.hasActiveVouchers) : groups,
				search,
				healthFilter
			),
		[groups, isHidingEmptyGroups, search, healthFilter]
	)
	const expandedGroupIds = visibleGroups
		.map(group => group.id)
		.filter(id => toggledGroupIds.includes(id) !== isFiltering)

	const vouchers = Health.getVouchers(partner)
	const findVoucher = (ref: string | null) => vouchers.find(voucher => voucher.ref === ref)

	const expiringVoucher = findVoucher(expiringRef)
	const datesVoucher = findVoucher(datesRef)
	const stockVoucher = findVoucher(stockRef)
	const detailsVoucher = findVoucher(detailsRef) ?? null

	const groupOptions = partner.groups.map(group => ({
		value: group.id,
		label: `${group.name} (${group.category})`,
	}))
	const campaignOptions = (campaigns ?? []).map(campaign => ({
		value: campaign.ref,
		label: campaign.is_default ? `${campaign.name} (default)` : campaign.name,
	}))

	const handleOnGroupToggle = (groupId: string) => {
		setToggledGroupIds(ids =>
			ids.includes(groupId) ? ids.filter(id => id !== groupId) : [...ids, groupId]
		)
	}

	const handleOnExpandAllChange = (isExpanded: boolean) => {
		// Flip every visible group away from the default only where it differs from the target.
		setToggledGroupIds(isExpanded === isFiltering ? [] : visibleGroups.map(group => group.id))
	}

	const handleOnSearchChange = (value: string) => {
		setSearch(value)
		setToggledGroupIds([])

		// Once the user edits the search, the link's voucher no longer applies.
		if (voucherParam) {
			setSearchParams(
				params => {
					params.delete('voucher')
					return params
				},
				{ replace: true }
			)
		}
	}

	const handleOnHealthFilterChange = (value: string) => {
		setHealthFilter(value)
		setToggledGroupIds([])
	}

	const handleOnConfirmExpire = () => {
		if (!expiringRef) return

		dispatch(expireVoucherRequest(partner.ref, expiringRef))
		setExpiringRef(null)
	}

	const handleOnDatesClick = (voucherRef: string) => {
		const voucher = findVoucher(voucherRef)
		if (!voucher) return

		setStartDate(Utils.toDateInputValue(voucher.start_at))
		setEndDate(Utils.toDateInputValue(voucher.end_at))
		setDatesError(null)
		setDatesRef(voucherRef)
	}

	const handleOnDatesSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!datesRef) return

		if (!startDate || !endDate || endDate <= startDate) {
			setDatesError('The end date must be after the start date.')
			return
		}

		dispatch(
			updateVoucherDatesRequest(partner.ref, datesRef, {
				start_at: new Date(`${startDate}T00:00:00`).toISOString(),
				end_at: new Date(`${endDate}T23:59:59`).toISOString(),
			})
		)
		setDatesRef(null)
	}

	const handleOnStockClick = (voucherRef: string) => {
		setStockAmount('')
		setStockError(null)
		setStockRef(voucherRef)
	}

	const handleOnStockSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!stockRef) return

		const amount = Number(stockAmount)

		if (!Number.isInteger(amount) || amount <= 0) {
			setStockError('Enter a whole number greater than 0.')
			return
		}

		dispatch(topUpVoucherStockRequest(partner.ref, stockRef, amount))
		setStockRef(null)
	}

	const handleOnCreateOpenChange = (open: boolean) => {
		if (open) {
			const defaultCampaign = campaigns?.find(campaign => campaign.is_default)
			setVoucherForm(
				emptyVoucherForm(partner.groups[0]?.id ?? '', defaultCampaign?.ref ?? '')
			)
			setVoucherErrors({})
		}

		setIsCreateOpen(open)
	}

	const handleOnVoucherFieldChange = <K extends keyof VoucherForm>(
		key: K,
		value: VoucherForm[K]
	) => {
		setVoucherForm(form => ({
			...form,
			[key]: value,
			// Partner cost follows the market value until it is edited separately, as before.
			...(key === 'market_value' && form.partner_cost === form.market_value
				? { partner_cost: value as string }
				: {}),
		}))
		setVoucherErrors(errors => ({ ...errors, [key]: undefined }))
	}

	const handleOnCreateSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const { voucher, errors } = parseVoucherForm(voucherForm)

		if (!voucher) {
			setVoucherErrors(errors)
			return
		}

		dispatch(createVoucherRequest(partner.ref, voucher))
		setIsCreateOpen(false)
	}

	const handleOnExportClick = () => {
		Reports.downloadCsv(buildVoucherCsv(partner), voucherCsvFilename(partner))
	}

	const handleOnStockReportClick = () => {
		dispatch(downloadStockReportRequest(partner.ref, partner.name))
	}

	const handleOnDetailsClick = (voucherRef: string) => {
		setIsAllocationFormOpen(false)
		setAllocationForm(emptyAllocationForm())
		setAllocationError(null)
		setDetailsRef(voucherRef)
	}

	const handleOnAllocationFieldChange = <K extends keyof AllocationForm>(
		key: K,
		value: AllocationForm[K]
	) => {
		setAllocationForm(form => ({ ...form, [key]: value }))
		setAllocationError(null)
	}

	const handleOnAllocationSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!detailsRef) return

		const error = validateAllocationForm(allocationForm)

		if (error) {
			setAllocationError(error)
			return
		}

		dispatch(
			createAllocationRequest(partner.ref, detailsRef, {
				start_at: new Date(`${allocationForm.start_at}T00:00:00`).toISOString(),
				end_at: new Date(`${allocationForm.end_at}T23:59:59`).toISOString(),
				available: allocationForm.is_unlimited ? null : Number(allocationForm.available),
			})
		)
		setIsAllocationFormOpen(false)
		setAllocationForm(emptyAllocationForm())
	}

	return (
		<>
			<PartnerVouchers
				groups={visibleGroups}
				hasGroups={groups.length > 0}
				thresholds={thresholds}
				isHidingEmptyGroups={isHidingEmptyGroups}
				isDownloadingReport={isDownloadingReport}
				expandedGroupIds={expandedGroupIds}
				search={search}
				healthFilter={healthFilter}
				healthOptions={VOUCHER_HEALTH_OPTIONS}
				shownVoucherCount={countVouchers(visibleGroups)}
				totalVoucherCount={vouchers.length}
				expiringVoucherName={expiringVoucher?.name ?? null}
				datesDialog={{
					open: datesVoucher !== undefined,
					voucherName: datesVoucher?.name ?? '',
					startDate,
					endDate,
					error: datesError,
				}}
				stockDialog={{
					open: stockVoucher !== undefined,
					voucherName: stockVoucher?.name ?? '',
					currentStock: stockVoucher
						? `${Utils.formatFullNumber(stockVoucher.stock)} / ${Utils.formatFullNumber(stockVoucher.pool)}`
						: '',
					amount: stockAmount,
					error: stockError,
				}}
				createDialog={{
					open: isCreateOpen,
					currency: partner.currency,
					form: voucherForm,
					errors: voucherErrors,
					groupOptions,
					campaignOptions,
					isSaving,
					onOpenChange: handleOnCreateOpenChange,
					onFieldChange: handleOnVoucherFieldChange,
					onSubmit: handleOnCreateSubmit,
				}}
				detailsSheet={{
					voucher: detailsVoucher,
					currency: partner.currency,
					campaignName:
						campaigns?.find(campaign => campaign.ref === detailsVoucher?.campaign_ref)
							?.name ??
						detailsVoucher?.campaign_ref ??
						'—',
					isAllocationFormOpen,
					allocationForm,
					allocationError,
					isSaving,
					onOpenChange: open => !open && setDetailsRef(null),
					onAllocationFormToggle: () => setIsAllocationFormOpen(open => !open),
					onAllocationFieldChange: handleOnAllocationFieldChange,
					onAllocationSubmit: handleOnAllocationSubmit,
				}}
				onHideEmptyGroupsChange={setIsHidingEmptyGroups}
				onGroupToggle={handleOnGroupToggle}
				onExpandAllChange={handleOnExpandAllChange}
				onSearchChange={handleOnSearchChange}
				onHealthFilterChange={handleOnHealthFilterChange}
				onCreateClick={() => handleOnCreateOpenChange(true)}
				onExportClick={handleOnExportClick}
				onStockReportClick={handleOnStockReportClick}
				onDetailsClick={handleOnDetailsClick}
				onExpireClick={setExpiringRef}
				onExpireOpenChange={open => !open && setExpiringRef(null)}
				onConfirmExpire={handleOnConfirmExpire}
				onDatesClick={handleOnDatesClick}
				onDatesOpenChange={open => !open && setDatesRef(null)}
				onStartDateChange={setStartDate}
				onEndDateChange={setEndDate}
				onDatesSubmit={handleOnDatesSubmit}
				onStockClick={handleOnStockClick}
				onStockOpenChange={open => !open && setStockRef(null)}
				onStockAmountChange={value => {
					setStockAmount(value)
					setStockError(null)
				}}
				onStockSubmit={handleOnStockSubmit}
			/>
		</>
	)
}

export default PartnerVouchersContainer
