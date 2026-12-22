import { useMemo, useRef, useState } from 'react'
import type React from 'react'
import SearchableSelect, {
	type SearchableSelectOption,
} from '@/components/shared/SearchableSelect.component'

export type { SearchableSelectOption }

type SearchableSelectContainerProps = {
	value: string | undefined
	options: SearchableSelectOption[]
	placeholder?: string
	searchPlaceholder?: string
	size?: 'sm' | 'default'
	id?: string
	className?: string
	disabled?: boolean
	'aria-label'?: string
	onValueChange: (value: string) => void
}

// Drop-in for a single-choice Select with a search box above the options. Keyboard: type to
// filter, arrow keys to move, Enter to pick, Escape to close.
function SearchableSelectContainer({
	value,
	options,
	placeholder = 'Select…',
	searchPlaceholder = 'Search…',
	size = 'default',
	id,
	className,
	disabled = false,
	'aria-label': ariaLabel,
	onValueChange,
}: SearchableSelectContainerProps) {
	const [isOpen, setIsOpen] = useState(false)
	const [search, setSearch] = useState('')
	const [activeIndex, setActiveIndex] = useState(0)
	const listRef = useRef<HTMLUListElement>(null)

	const selected = options.find(option => option.value === value)

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase()
		return query
			? options.filter(option => option.label.toLowerCase().includes(query))
			: options
	}, [options, search])

	const handleOnOpenChange = (open: boolean) => {
		setIsOpen(open)
		setSearch('')
		setActiveIndex(
			Math.max(
				0,
				options.findIndex(option => option.value === value)
			)
		)
	}

	const handleOnSearchChange = (next: string) => {
		setSearch(next)
		setActiveIndex(0)
	}

	const handleOnSelect = (option: SearchableSelectOption) => {
		onValueChange(option.value)
		setIsOpen(false)
	}

	const moveActive = (index: number) => {
		setActiveIndex(index)
		listRef.current?.children[index]?.scrollIntoView({ block: 'nearest' })
	}

	const handleOnKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'ArrowDown') {
			event.preventDefault()
			moveActive(Math.min(filtered.length - 1, activeIndex + 1))
		} else if (event.key === 'ArrowUp') {
			event.preventDefault()
			moveActive(Math.max(0, activeIndex - 1))
		} else if (event.key === 'Enter') {
			event.preventDefault()
			const option = filtered[activeIndex]
			if (option) handleOnSelect(option)
		}
	}

	return (
		<SearchableSelect
			value={value}
			selected={selected}
			filtered={filtered}
			placeholder={placeholder}
			searchPlaceholder={searchPlaceholder}
			size={size}
			id={id}
			className={className}
			disabled={disabled}
			ariaLabel={ariaLabel}
			isOpen={isOpen}
			search={search}
			activeIndex={activeIndex}
			listRef={listRef}
			onOpenChange={handleOnOpenChange}
			onSearchChange={handleOnSearchChange}
			onKeyDown={handleOnKeyDown}
			onSelect={handleOnSelect}
			onActiveIndexChange={setActiveIndex}
		/>
	)
}

export default SearchableSelectContainer
