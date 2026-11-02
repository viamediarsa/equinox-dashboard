import type { ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import KpiCard from '@/components/shared/kpi-card/KpiCard.component'
import StatusBadge from '@/components/shared/status-badge/StatusBadge.component'
import ChangeLog from '@/components/shared/change-log/ChangeLog.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import type { DashboardKpi } from '@/containers/routes/layout/dashboard/Dashboard.helper'
import type { PartnerTabId } from '@/containers/routes/layout/partner/Partner.helper'
import type { ChangeLogEntry } from '@/redux/types/Partner.type'
import type { PartnerStatus } from '@/utils/Health'

type PartnerProps = {
	name: string
	meta: string
	status: PartnerStatus
	issueSummary: string
	kpis: DashboardKpi[]
	tabs: { id: PartnerTabId; label: string }[]
	activeTab: PartnerTabId
	changeLog: ChangeLogEntry[]
	isDeleteOpen: boolean
	children: ReactNode
	onTabChange: (tab: PartnerTabId) => void
	onDeleteOpenChange: (open: boolean) => void
	onConfirmDelete: () => void
}

function Partner({
	name,
	meta,
	status,
	issueSummary,
	kpis,
	tabs,
	activeTab,
	changeLog,
	isDeleteOpen,
	children,
	onTabChange,
	onDeleteOpenChange,
	onConfirmDelete,
}: PartnerProps) {
	return (
		<>
			<PageHeader
				title={name}
				backTo={{ href: '/partners', label: 'Partners' }}
				subtitle={
					<>
						<p className="font-mono text-xs">{meta}</p>
						{issueSummary && <p className="mt-2 text-sm">{issueSummary}</p>}
					</>
				}
				actions={
					<>
						<StatusBadge status={status} />
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label={`Delete ${name}`}
							className="text-critical hover:text-critical"
							onClick={() => onDeleteOpenChange(true)}
						>
							<Trash2 aria-hidden />
						</Button>
					</>
				}
			/>

			<div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
				{kpis.map(({ id, ...kpi }) => (
					<KpiCard key={id} {...kpi} />
				))}
			</div>

			<Tabs
				value={activeTab}
				onValueChange={value => onTabChange(value as PartnerTabId)}
				className="mt-5"
			>
				<TabsList className="no-scrollbar max-w-full overflow-x-auto">
					{tabs.map(tab => (
						<TabsTrigger key={tab.id} value={tab.id} className="px-3">
							{tab.label}
						</TabsTrigger>
					))}
				</TabsList>
			</Tabs>

			<div className="mt-4 space-y-4">{children}</div>

			<div className="mt-4">
				<ChangeLog entries={changeLog} />
			</div>

			<ConfirmDialog
				open={isDeleteOpen}
				title={`Delete ${name}?`}
				description="This removes the partner and all of its voucher configuration. This cannot be undone."
				confirmLabel="Delete partner"
				onOpenChange={onDeleteOpenChange}
				onConfirm={onConfirmDelete}
			/>
		</>
	)
}

export default Partner
