import React, { useMemo, useState } from 'react'
import Partners from '@/components/routes/layout/partners/Partners.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { createPartnerRequest, deletePartnerRequest } from '@/redux/actions/Partner.action'
import type { CreatePartnerPayload, PartnerProperties } from '@/redux/types/Partner.type'
import type { AddPartnerErrors } from '@/components/shared/add-partner-sheet/AddPartnerSheet.component'
import {
	EMPTY_NEW_PARTNER,
	partnerColumns,
	partnerFilters,
	sortPartnerRows,
	toPartnerRow,
	validateNewPartner,
	type PartnerFilter,
	type PartnerSortKey,
	type PartnerViewMode,
	type SortDirection,
} from './Partners.helper'

function PartnersContainer() {
	const dispatch = useAppDispatch()

	const partners = useAppSelector(state => state.partners.partners)
	const isSaving = useAppSelector(state => state.partners.isSaving)
	const thresholds = useAppSelector(state => state.settings.thresholds)

	const [viewMode, setViewMode] = useState<PartnerViewMode>('table')
	const [filter, setFilter] = useState<PartnerFilter>('all')
	const [search, setSearch] = useState('')
	const [sortKey, setSortKey] = useState<PartnerSortKey>('status')
	const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
	const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false)
	const [newPartner, setNewPartner] = useState<CreatePartnerPayload>(EMPTY_NEW_PARTNER)
	const [newPartnerErrors, setNewPartnerErrors] = useState<AddPartnerErrors>({})
	const [deletingRef, setDeletingRef] = useState<string | null>(null)

	const rows = useMemo(
		() => (partners ?? []).map(partner => toPartnerRow(partner, thresholds)),
		[partners, thresholds]
	)

	const filterCounts = useMemo(
		() =>
			Object.fromEntries(
				partnerFilters.map(item => [
					item.id,
					item.id === 'all'
						? rows.length
						: rows.filter(row => row.status === item.id).length,
				])
			) as Record<PartnerFilter, number>,
		[rows]
	)

	const visibleRows = useMemo(() => {
		const query = search.trim().toLowerCase()

		const filtered = rows.filter(
			row =>
				(filter === 'all' || row.status === filter) &&
				(query.length === 0 ||
					row.name.toLowerCase().includes(query) ||
					row.ref.includes(query))
		)

		return sortPartnerRows(filtered, sortKey, sortDirection)
	}, [rows, filter, search, sortKey, sortDirection])

	const attentionCount = filterCounts.critical + filterCounts.warning
	const deletingPartner = rows.find(row => row.ref === deletingRef) ?? null

	const handleOnSortChange = (key: PartnerSortKey) => {
		if (key === sortKey) {
			setSortDirection(direction => (direction === 'asc' ? 'desc' : 'asc'))
			return
		}

		setSortKey(key)
		setSortDirection(
			partnerColumns.find(column => column.key === key)?.numeric ? 'desc' : 'asc'
		)
	}

	const handleOnAddPartnerOpenChange = (open: boolean) => {
		if (open) {
			setNewPartner(EMPTY_NEW_PARTNER)
			setNewPartnerErrors({})
		}

		setIsAddPartnerOpen(open)
	}

	const handleOnNewPartnerFieldChange = (
		key: 'ref' | 'name' | 'currency' | 'ussd' | 'terms_url',
		value: string
	) => {
		setNewPartner(partner => ({ ...partner, [key]: value }))
		setNewPartnerErrors(errors => ({ ...errors, [key]: undefined }))
	}

	const handleOnNewPartnerPropertyChange = (key: keyof PartnerProperties, value: boolean) => {
		setNewPartner(partner => ({
			...partner,
			properties: { ...partner.properties, [key]: value },
		}))
	}

	const handleOnCreatePartnerSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const trimmed: CreatePartnerPayload = {
			...newPartner,
			ref: newPartner.ref.trim(),
			name: newPartner.name.trim(),
			ussd: newPartner.ussd.trim(),
			terms_url: newPartner.terms_url.trim(),
		}
		const errors = validateNewPartner(
			trimmed,
			rows.map(row => row.ref)
		)

		if (Object.values(errors).some(Boolean)) {
			setNewPartnerErrors(errors)
			return
		}

		dispatch(createPartnerRequest(trimmed))
	}

	const handleOnConfirmDelete = () => {
		if (!deletingRef) return

		dispatch(deletePartnerRequest(deletingRef))
		setDeletingRef(null)
	}

	return (
		<>
			<Partners
				isLoading={partners === null}
				rows={visibleRows}
				totalCount={rows.length}
				attentionCount={attentionCount}
				viewMode={viewMode}
				filters={partnerFilters}
				filterCounts={filterCounts}
				activeFilter={filter}
				search={search}
				columns={partnerColumns}
				sortKey={sortKey}
				sortDirection={sortDirection}
				thresholds={thresholds}
				isAddPartnerOpen={isAddPartnerOpen}
				newPartner={newPartner}
				newPartnerErrors={newPartnerErrors}
				isSaving={isSaving}
				deletingPartnerName={deletingPartner?.name ?? null}
				onViewModeChange={setViewMode}
				onFilterChange={setFilter}
				onSearchChange={setSearch}
				onSortChange={handleOnSortChange}
				onAddPartnerOpenChange={handleOnAddPartnerOpenChange}
				onNewPartnerFieldChange={handleOnNewPartnerFieldChange}
				onNewPartnerPropertyChange={handleOnNewPartnerPropertyChange}
				onCreatePartnerSubmit={handleOnCreatePartnerSubmit}
				onDeleteClick={setDeletingRef}
				onDeleteOpenChange={open => !open && setDeletingRef(null)}
				onConfirmDelete={handleOnConfirmDelete}
			/>
		</>
	)
}

export default PartnersContainer
