import { useMemo, useState } from 'react'

export const ALL_FILTER = 'all'

type ListFilterOptions<T> = {
	// Text the search box matches against, case-insensitively.
	searchText: (item: T) => string
	// Whether an item passes the selected filter; never called for `ALL_FILTER`.
	matchesFilter?: (item: T, filter: string) => boolean
}

// Search and one select filter for a list card. Keeps its own state so each card filters on
// its own.
export const useListFilter = <T>(
	items: T[],
	{ searchText, matchesFilter }: ListFilterOptions<T>
) => {
	const [search, setSearch] = useState('')
	const [filter, setFilter] = useState(ALL_FILTER)

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase()

		return items.filter(
			item =>
				(!query || searchText(item).toLowerCase().includes(query)) &&
				(filter === ALL_FILTER || !matchesFilter || matchesFilter(item, filter))
		)
		// The callbacks are inline functions; filtering only depends on the data and inputs.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [items, search, filter])

	return { items: filtered, total: items.length, search, setSearch, filter, setFilter }
}

export type ListFilter<T> = ReturnType<typeof useListFilter<T>>
