import type React from 'react'
import { Link } from 'react-router'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import PartnerSelect from '@/components/shared/partner-select/PartnerSelect.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import TemplateDialog from '@/components/shared/template-dialog/TemplateDialog.component'
import TablePagination from '@/components/shared/table-pagination/TablePagination.component'
import type { Partner, PartnerTemplate, TemplateType } from '@/redux/types/Partner.type'

type TemplateRow = {
	template: PartnerTemplate
	preview: string
	meta: string
}

type TemplatesProps = {
	isLoading: boolean
	partners: Partner[]
	partnerRef: string | null
	partnerName: string
	ussd: string
	templates: TemplateRow[]
	total: number
	page: number
	pageSize: number
	dialog: Omit<React.ComponentProps<typeof TemplateDialog>, 'partnerName' | 'ussd'>
	deletingTemplateType: TemplateType | null
	onPartnerChange: (partnerRef: string) => void
	onPageChange: (page: number) => void
	onPageSizeChange: (pageSize: number) => void
	onCreateClick: () => void
	onEditClick: (template: PartnerTemplate) => void
	onDeleteClick: (templateRef: string) => void
	onDeleteOpenChange: (open: boolean) => void
	onConfirmDelete: () => void
}

function Templates({
	isLoading,
	partners,
	partnerRef,
	partnerName,
	ussd,
	templates,
	total,
	page,
	pageSize,
	dialog,
	deletingTemplateType,
	onPartnerChange,
	onPageChange,
	onPageSizeChange,
	onCreateClick,
	onEditClick,
	onDeleteClick,
	onDeleteOpenChange,
	onConfirmDelete,
}: TemplatesProps) {
	return (
		<>
			<PageHeader
				title="Templates"
				subtitle={
					partnerRef ? (
						<>
							{total} SMS templates for {partnerName} ·{' '}
							<Link
								to={`/partners/${partnerRef}?tab=templates`}
								className="text-primary hover:underline"
							>
								see defaults
							</Link>
						</>
					) : (
						'SMS templates'
					)
				}
				actions={
					<>
						<PartnerSelect
							partners={partners}
							value={partnerRef}
							onChange={onPartnerChange}
						/>
						<Button onClick={onCreateClick} disabled={!partnerRef}>
							<Plus aria-hidden />
							Create template
						</Button>
					</>
				}
			/>

			<div className="overflow-hidden rounded-xl border bg-card">
				{isLoading ? (
					<div className="space-y-2 p-4">
						{Array.from({ length: 4 }, (_, index) => (
							<Skeleton key={index} className="h-14" />
						))}
					</div>
				) : total === 0 ? (
					<EmptyState>
						This partner uses the platform defaults for every message. Create a template
						to override one.
					</EmptyState>
				) : (
					<>
						<ul className="divide-y">
							{templates.map(({ template, preview, meta }) => (
								<li
									key={template.ref}
									className="grid gap-3 px-4 py-3 md:grid-cols-[8rem_1fr_auto] md:items-start"
								>
									<span className="w-fit rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
										{template.type}
									</span>
									<div className="min-w-0 space-y-1">
										<p className="font-mono text-xs break-words">
											{template.value}
										</p>
										<p className="text-xs text-muted-foreground">
											<span className="font-medium text-foreground">
												Preview:
											</span>{' '}
											{preview}
										</p>
										<p className="font-mono text-[11px] text-muted-foreground">
											{meta}
										</p>
									</div>
									<div className="flex gap-1">
										<Button
											variant="ghost"
											size="icon-sm"
											aria-label={`Edit ${template.type} template`}
											onClick={() => onEditClick(template)}
										>
											<Pencil aria-hidden />
										</Button>
										<Button
											variant="ghost"
											size="icon-sm"
											aria-label={`Delete ${template.type} template`}
											className="text-critical hover:text-critical"
											onClick={() => onDeleteClick(template.ref)}
										>
											<Trash2 aria-hidden />
										</Button>
									</div>
								</li>
							))}
						</ul>

						<TablePagination
							page={page}
							pageSize={pageSize}
							total={total}
							onPageChange={onPageChange}
							onPageSizeChange={onPageSizeChange}
						/>
					</>
				)}
			</div>

			<TemplateDialog {...dialog} partnerName={partnerName} ussd={ussd} />

			<ConfirmDialog
				open={deletingTemplateType !== null}
				title={`Delete ${deletingTemplateType ?? ''} template?`}
				description="You won't be able to revert this. Core message types fall back to the platform default."
				confirmLabel="Delete template"
				onOpenChange={onDeleteOpenChange}
				onConfirm={onConfirmDelete}
			/>
		</>
	)
}

export default Templates
