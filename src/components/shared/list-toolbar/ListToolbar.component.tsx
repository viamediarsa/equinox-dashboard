import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'

export type ListToolbarOption = { id: string; label: string }

type ListToolbarProps = {
	search: string
	searchPlaceholder: string
	shownCount: number
	totalCount: number
	filter?: string
	filterLabel?: string
	filterOptions?: ListToolbarOption[]
	onSearchChange: (value: string) => void
	onFilterChange?: (value: string) => void
}

// Search box, optional filter and a result count, shown above a card's scrollable list.
function ListToolbar({
	search,
	searchPlaceholder,
	shownCount,
	totalCount,
	filter,
	filterLabel,
	filterOptions,
	onSearchChange,
	onFilterChange,
}: ListToolbarProps) {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<div className="relative min-w-40 flex-1">
				<Search
					className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
					aria-hidden
				/>
				<Input
					type="search"
					value={search}
					onChange={event => onSearchChange(event.target.value)}
					placeholder={searchPlaceholder}
					aria-label={searchPlaceholder}
					className="h-8 pl-8 text-sm"
				/>
			</div>

			{filterOptions && filter !== undefined && onFilterChange && (
				<SearchableSelect
					size="sm"
					className="w-40"
					aria-label={filterLabel}
					value={filter}
					options={filterOptions.map(option => ({
						value: option.id,
						label: option.label,
					}))}
					onValueChange={onFilterChange}
				/>
			)}

			<span className="text-xs text-muted-foreground tabular-nums">
				{shownCount === totalCount ? totalCount : `${shownCount} of ${totalCount}`}
			</span>
		</div>
	)
}

export default ListToolbar
