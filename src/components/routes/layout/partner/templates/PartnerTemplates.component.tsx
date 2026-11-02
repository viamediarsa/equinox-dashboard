import type React from 'react'
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import TemplateDialog from '@/components/shared/template-dialog/TemplateDialog.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import EmptyState from '@/components/shared/empty-state/EmptyState.component'
import type { PartnerTemplate, TemplateType } from '@/redux/types/Partner.type'

type CoreTemplateView = {
	type: TemplateType
	value: string
	override: PartnerTemplate | null
	preview: string
	meta: string
}

type ExtraTemplateView = {
	template: PartnerTemplate
	preview: string
	meta: string
}

type PartnerTemplatesProps = {
	partnerName: string
	ussd: string
	coreTemplates: CoreTemplateView[]
	extraTemplates: ExtraTemplateView[]
	dialog: {
		open: boolean
		mode: 'create' | 'edit'
		type: TemplateType
		value: string
		error: string | null
		isSaving: boolean
		onOpenChange: (open: boolean) => void
		onTypeChange: (type: TemplateType) => void
		onValueChange: (value: string) => void
		onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
	}
	deletingTemplateType: TemplateType | null
	onOverrideClick: (type: TemplateType) => void
	onEditClick: (template: PartnerTemplate) => void
	onDeleteClick: (templateRef: string) => void
	onAddClick: () => void
	onDeleteOpenChange: (open: boolean) => void
	onConfirmDelete: () => void
}

type TemplateCardProps = {
	title: string
	badge: string
	isHighlighted: boolean
	value: string
	preview: string
	meta: string
	actions: React.ReactNode
}

function TemplateCard({
	title,
	badge,
	isHighlighted,
	value,
	preview,
	meta,
	actions,
}: TemplateCardProps) {
	return (
		<section className="rounded-xl border bg-card p-4">
			<div className="flex flex-wrap items-center gap-2">
				<h2 className="text-sm font-bold tracking-wide uppercase">{title}</h2>
				<span
					className={cn(
						'rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
						isHighlighted
							? 'border-primary/40 bg-accent text-accent-foreground'
							: 'text-muted-foreground'
					)}
				>
					{badge}
				</span>
				<div className="ml-auto flex gap-1.5">{actions}</div>
			</div>

			<p className="mt-3 rounded-md bg-muted px-3 py-2 font-mono text-xs leading-relaxed">
				{value}
			</p>

			<div className="mt-3 rounded-md bg-muted/60 px-3 py-2">
				<p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
					SMS preview
				</p>
				<p className="mt-1 text-sm">{preview}</p>
				<p className="mt-1 font-mono text-[11px] text-muted-foreground">{meta}</p>
			</div>
		</section>
	)
}

function PartnerTemplates({
	partnerName,
	ussd,
	coreTemplates,
	extraTemplates,
	dialog,
	deletingTemplateType,
	onOverrideClick,
	onEditClick,
	onDeleteClick,
	onAddClick,
	onDeleteOpenChange,
	onConfirmDelete,
}: PartnerTemplatesProps) {
	return (
		<>
			<div className="grid gap-4 lg:grid-cols-2">
				{coreTemplates.map(item => (
					<TemplateCard
						key={item.type}
						title={item.type}
						badge={item.override ? 'Overridden' : 'Inherited default'}
						isHighlighted={item.override !== null}
						value={item.value}
						preview={item.preview}
						meta={item.meta}
						actions={
							item.override ? (
								<>
									<Button
										variant="ghost"
										size="sm"
										onClick={() => onDeleteClick(item.override!.ref)}
									>
										<RotateCcw aria-hidden />
										Reset
									</Button>
									<Button
										variant="outline"
										size="sm"
										onClick={() => onEditClick(item.override!)}
									>
										<Pencil aria-hidden />
										Edit
									</Button>
								</>
							) : (
								<Button
									variant="outline"
									size="sm"
									onClick={() => onOverrideClick(item.type)}
								>
									<Pencil aria-hidden />
									Override default
								</Button>
							)
						}
					/>
				))}
			</div>

			<div className="flex items-center justify-between pt-2">
				<p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
					Other templates · {extraTemplates.length}
				</p>
				<Button size="sm" onClick={onAddClick}>
					<Plus aria-hidden />
					Add template
				</Button>
			</div>

			{extraTemplates.length === 0 ? (
				<div className="rounded-xl border bg-card">
					<EmptyState>No welcome, notification or custom templates yet.</EmptyState>
				</div>
			) : (
				<div className="grid gap-4 lg:grid-cols-2">
					{extraTemplates.map(item => (
						<TemplateCard
							key={item.template.ref}
							title={item.template.type}
							badge="Partner template"
							isHighlighted
							value={item.template.value}
							preview={item.preview}
							meta={item.meta}
							actions={
								<>
									<Button
										variant="ghost"
										size="sm"
										className="text-critical hover:text-critical"
										onClick={() => onDeleteClick(item.template.ref)}
									>
										<Trash2 aria-hidden />
										Delete
									</Button>
									<Button
										variant="outline"
										size="sm"
										onClick={() => onEditClick(item.template)}
									>
										<Pencil aria-hidden />
										Edit
									</Button>
								</>
							}
						/>
					))}
				</div>
			)}

			<TemplateDialog {...dialog} partnerName={partnerName} ussd={ussd} />

			<ConfirmDialog
				open={deletingTemplateType !== null}
				title={`Delete ${deletingTemplateType ?? ''} template?`}
				description="Core message types fall back to the platform default once their override is removed."
				confirmLabel="Delete template"
				onOpenChange={onDeleteOpenChange}
				onConfirm={onConfirmDelete}
			/>
		</>
	)
}

export default PartnerTemplates
