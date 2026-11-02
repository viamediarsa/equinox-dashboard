import { useEffect, useState } from 'react'
import Templates from '@/components/routes/layout/templates/Templates.component'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useSelectedPartner } from '@/hooks/useSelectedPartner'
import { useTemplateEditor } from '@/hooks/useTemplateEditor'
import { PAGE_SIZE_OPTIONS } from '@/components/shared/table-pagination/TablePagination.component'
import { describePreview } from '@/utils/Templates'

function TemplatesContainer() {
	const { partners, partner, isLoading, setPartnerRef } = useSelectedPartner()
	const isSaving = useAppSelector(state => state.partners.isSaving)
	const editor = useTemplateEditor(partner?.ref ?? null)

	const [page, setPage] = useState(0)
	const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])

	useEffect(() => {
		setPage(0)
	}, [partner?.ref])

	const templates = (partner?.templates ?? []).map(template => ({
		template,
		...describePreview(template.value, partner?.ussd ?? ''),
	}))
	const deletingTemplate = partner?.templates.find(item => item.ref === editor.deletingRef)

	return (
		<>
			<Templates
				isLoading={isLoading}
				partners={partners}
				partnerRef={partner?.ref ?? null}
				partnerName={partner?.name ?? ''}
				ussd={partner?.ussd ?? ''}
				templates={templates.slice(page * pageSize, (page + 1) * pageSize)}
				total={templates.length}
				page={page}
				pageSize={pageSize}
				dialog={{ ...editor.dialog, isSaving }}
				deletingTemplateType={deletingTemplate?.type ?? null}
				onPartnerChange={setPartnerRef}
				onPageChange={setPage}
				onPageSizeChange={size => {
					setPageSize(size)
					setPage(0)
				}}
				onCreateClick={() => editor.openCreate()}
				onEditClick={editor.openEdit}
				onDeleteClick={editor.requestDelete}
				onDeleteOpenChange={open => !open && editor.cancelDelete()}
				onConfirmDelete={editor.confirmDelete}
			/>
		</>
	)
}

export default TemplatesContainer
