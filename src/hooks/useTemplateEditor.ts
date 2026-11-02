import React, { useState } from 'react'
import { useAppDispatch } from './useAppDispatch'
import {
	createTemplateRequest,
	deleteTemplateRequest,
	updateTemplateRequest,
} from '@/redux/actions/Partner.action'
import type { PartnerTemplate, TemplateType } from '@/redux/types/Partner.type'
import { DEFAULT_TEMPLATES } from '@/utils/Templates'

// Shared create / edit / delete flow for partner SMS templates.
export const useTemplateEditor = (partnerRef: string | null) => {
	const dispatch = useAppDispatch()

	const [isOpen, setIsOpen] = useState(false)
	const [editingRef, setEditingRef] = useState<string | null>(null)
	const [type, setType] = useState<TemplateType>('AWARDED')
	const [value, setValue] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [deletingRef, setDeletingRef] = useState<string | null>(null)

	const openCreate = (initialType: TemplateType = 'AWARDED') => {
		setEditingRef(null)
		setType(initialType)
		setValue(DEFAULT_TEMPLATES[initialType] ?? '')
		setError(null)
		setIsOpen(true)
	}

	const openEdit = (template: PartnerTemplate) => {
		setEditingRef(template.ref)
		setType(template.type)
		setValue(template.value)
		setError(null)
		setIsOpen(true)
	}

	const handleOnValueChange = (next: string) => {
		setValue(next)
		setError(null)
	}

	const handleOnSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!partnerRef) return

		const trimmed = value.trim()
		if (trimmed.length === 0) {
			setError('Enter the message text.')
			return
		}

		dispatch(
			editingRef
				? updateTemplateRequest(partnerRef, editingRef, { type, value: trimmed })
				: createTemplateRequest(partnerRef, { type, value: trimmed })
		)
		setIsOpen(false)
	}

	const confirmDelete = () => {
		if (!partnerRef || !deletingRef) return

		dispatch(deleteTemplateRequest(partnerRef, deletingRef))
		setDeletingRef(null)
	}

	return {
		dialog: {
			open: isOpen,
			mode: editingRef ? ('edit' as const) : ('create' as const),
			type,
			value,
			error,
			onOpenChange: setIsOpen,
			onTypeChange: setType,
			onValueChange: handleOnValueChange,
			onSubmit: handleOnSubmit,
		},
		deletingRef,
		openCreate,
		openEdit,
		requestDelete: setDeletingRef,
		cancelDelete: () => setDeletingRef(null),
		confirmDelete,
	}
}
