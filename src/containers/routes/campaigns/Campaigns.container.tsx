import React, { useEffect, useState } from 'react'
import Campaigns from '@/components/routes/campaigns/Campaigns.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useSelectedPartner } from '@/hooks/useSelectedPartner'
import {
	createCampaignRequest,
	deleteCampaignRequest,
	fetchCampaignRequest,
	fetchCampaignsRequest,
	updateCampaignRequest,
} from '@/redux/actions/Campaign.action'
import { PAGE_SIZE_OPTIONS } from '@/components/shared/TablePagination.component'
import {
	EMPTY_CAMPAIGN_FORM,
	parseCampaignForm,
	toCampaignForm,
	type CampaignForm,
	type CampaignFormErrors,
} from './Campaigns.helper'

function CampaignsContainer() {
	const dispatch = useAppDispatch()
	const { partners, partner, isLoading: isLoadingPartners, setPartnerRef } = useSelectedPartner()

	const campaigns = useAppSelector(state =>
		partner ? state.campaigns.byPartner[partner.ref] : undefined
	)
	const isSaving = useAppSelector(state => state.campaigns.isSaving)
	const loadingRef = useAppSelector(state => state.campaigns.loadingRef)
	const campaignsError = useAppSelector(state => state.campaigns.error)

	const [page, setPage] = useState(0)
	const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])
	const [isDialogOpen, setIsDialogOpen] = useState(false)
	const [editingRef, setEditingRef] = useState<string | null>(null)
	const [form, setForm] = useState<CampaignForm>(EMPTY_CAMPAIGN_FORM)
	const [errors, setErrors] = useState<CampaignFormErrors>({})
	const [deletingRef, setDeletingRef] = useState<string | null>(null)

	useEffect(() => {
		if (partner) dispatch(fetchCampaignsRequest(partner.ref))
		setPage(0)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [partner?.ref])

	const list = campaigns ?? []
	const isLoadingDetails = editingRef !== null && loadingRef === editingRef
	const editingCampaign = list.find(campaign => campaign.ref === editingRef)

	// The list has no grand prize or terms, so editing loads the campaign first and fills the
	// form once it arrives. Saving without them would wipe them on Equinox.
	useEffect(() => {
		if (!isDialogOpen || !editingCampaign || isLoadingDetails) return

		// Could not load it: close rather than risk saving empty fields over the real ones.
		if (campaignsError) setIsDialogOpen(false)
		else setForm(toCampaignForm(editingCampaign))
		// Only when the loaded campaign arrives, not on every keystroke.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isLoadingDetails])
	const visibleCampaigns = list.slice(page * pageSize, (page + 1) * pageSize)
	const deletingCampaign = list.find(campaign => campaign.ref === deletingRef)

	const handleOnCreateClick = () => {
		setEditingRef(null)
		setForm(EMPTY_CAMPAIGN_FORM)
		setErrors({})
		setIsDialogOpen(true)
	}

	const handleOnEditClick = (campaignRef: string) => {
		const campaign = list.find(item => item.ref === campaignRef)
		if (!campaign || !partner) return

		dispatch(fetchCampaignRequest(partner.ref, campaignRef))
		setEditingRef(campaignRef)
		setForm(toCampaignForm(campaign))
		setErrors({})
		setIsDialogOpen(true)
	}

	const handleOnFieldChange = (key: keyof CampaignForm, value: string) => {
		setForm(current => ({ ...current, [key]: value }))
		setErrors(current => ({ ...current, [key]: undefined }))
	}

	const handleOnSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!partner) return

		const result = parseCampaignForm(form)

		if (!result.campaign) {
			setErrors(result.errors)
			return
		}

		dispatch(
			editingRef
				? updateCampaignRequest(partner.ref, editingRef, result.campaign)
				: createCampaignRequest(partner.ref, result.campaign)
		)
		setIsDialogOpen(false)
	}

	const handleOnConfirmDelete = () => {
		if (!partner || !deletingRef) return

		dispatch(deleteCampaignRequest(partner.ref, deletingRef))
		setDeletingRef(null)
		setPage(0)
	}

	return (
		<>
			<Campaigns
				isLoading={isLoadingPartners || campaigns === undefined}
				partners={partners}
				partnerRef={partner?.ref ?? null}
				partnerName={partner?.name ?? ''}
				campaigns={visibleCampaigns}
				total={list.length}
				page={page}
				pageSize={pageSize}
				dialog={{
					open: isDialogOpen,
					mode: editingRef ? 'edit' : 'create',
					form,
					errors,
					isSaving,
					isLoadingDetails,
				}}
				deletingCampaignName={deletingCampaign?.name ?? null}
				onPartnerChange={setPartnerRef}
				onPageChange={setPage}
				onPageSizeChange={size => {
					setPageSize(size)
					setPage(0)
				}}
				onCreateClick={handleOnCreateClick}
				onEditClick={handleOnEditClick}
				onDeleteClick={setDeletingRef}
				onDialogOpenChange={setIsDialogOpen}
				onFieldChange={handleOnFieldChange}
				onSubmit={handleOnSubmit}
				onDeleteOpenChange={open => !open && setDeletingRef(null)}
				onConfirmDelete={handleOnConfirmDelete}
			/>
		</>
	)
}

export default CampaignsContainer
