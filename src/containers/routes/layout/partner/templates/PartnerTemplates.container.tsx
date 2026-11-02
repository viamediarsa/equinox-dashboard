import PartnerTemplates from '@/components/routes/layout/partner/templates/PartnerTemplates.component'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useTemplateEditor } from '@/hooks/useTemplateEditor'
import type { Partner } from '@/redux/types/Partner.type'
import { CORE_TEMPLATE_TYPES, DEFAULT_TEMPLATES, describePreview } from '@/utils/Templates'

type PartnerTemplatesContainerProps = {
	partner: Partner
}

function PartnerTemplatesContainer({ partner }: PartnerTemplatesContainerProps) {
	const isSaving = useAppSelector(state => state.partners.isSaving)
	const editor = useTemplateEditor(partner.ref)

	const coreTemplates = CORE_TEMPLATE_TYPES.map(type => {
		const override = partner.templates.find(template => template.type === type) ?? null
		const value = override?.value ?? DEFAULT_TEMPLATES[type] ?? ''

		return { type, value, override, ...describePreview(value, partner.ussd) }
	})

	const coreRefs = coreTemplates.map(item => item.override?.ref)
	const extraTemplates = partner.templates
		.filter(template => !coreRefs.includes(template.ref))
		.map(template => ({ template, ...describePreview(template.value, partner.ussd) }))

	const deletingTemplate = partner.templates.find(item => item.ref === editor.deletingRef)

	return (
		<>
			<PartnerTemplates
				partnerName={partner.name}
				ussd={partner.ussd}
				coreTemplates={coreTemplates}
				extraTemplates={extraTemplates}
				dialog={{ ...editor.dialog, isSaving }}
				deletingTemplateType={deletingTemplate?.type ?? null}
				onOverrideClick={editor.openCreate}
				onEditClick={editor.openEdit}
				onDeleteClick={editor.requestDelete}
				onAddClick={() => editor.openCreate('CUSTOM')}
				onDeleteOpenChange={open => !open && editor.cancelDelete()}
				onConfirmDelete={editor.confirmDelete}
			/>
		</>
	)
}

export default PartnerTemplatesContainer
