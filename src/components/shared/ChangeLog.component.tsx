import { History } from 'lucide-react'
import type { ListFilter } from '@/hooks/useListFilter'
import { Utils } from '@/utils/Utils'
import type { ChangeLogEntry } from '@/redux/types/ChangeLog.type'
import Panel from './Panel.component'
import EmptyState from './EmptyState.component'
import ListToolbar from './ListToolbar.component'

type ChangeLogProps = {
	list: ListFilter<ChangeLogEntry>
}

function ChangeLog({ list }: ChangeLogProps) {
	return (
		<Panel
			title="Change log"
			description="Changes made from this browser"
			isScrollable
			toolbar={
				list.total > 0 && (
					<ListToolbar
						search={list.search}
						searchPlaceholder="Search changes"
						shownCount={list.items.length}
						totalCount={list.total}
						onSearchChange={list.setSearch}
					/>
				)
			}
		>
			{list.total === 0 ? (
				<EmptyState>No changes yet</EmptyState>
			) : list.items.length === 0 ? (
				<EmptyState>No changes match.</EmptyState>
			) : (
				<ul className="divide-y">
					{list.items.map(entry => (
						<li key={entry.id} className="flex items-center gap-3 py-2 text-sm">
							<History
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden
							/>
							<span className="flex-1">{entry.message}</span>
							<span className="text-xs text-muted-foreground">
								{Utils.formatRelative(entry.created_at)}
							</span>
						</li>
					))}
				</ul>
			)}
		</Panel>
	)
}

export default ChangeLog
