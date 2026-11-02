import { useMemo, useRef, useState } from 'react'
import type React from 'react'
import { Popover } from 'radix-ui'
import { CheckIcon, ChevronDownIcon, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export type SearchableSelectOption = { value: string; label: string }

type SearchableSelectProps = {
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
function SearchableSelect({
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
}: SearchableSelectProps) {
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
		// Modal, so the list still scrolls when the select sits inside a dialog.
		<Popover.Root open={isOpen} onOpenChange={handleOnOpenChange} modal>
			<Popover.Trigger
				id={id}
				disabled={disabled}
				aria-label={ariaLabel}
				role="combobox"
				aria-expanded={isOpen}
				data-size={size}
				className={cn(
					'flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] dark:bg-input/30 dark:hover:bg-input/50',
					className
				)}
			>
				<span className={cn('truncate', !selected && 'text-muted-foreground')}>
					{selected?.label ?? placeholder}
				</span>
				<ChevronDownIcon
					className="pointer-events-none size-4 shrink-0 text-muted-foreground"
					aria-hidden
				/>
			</Popover.Trigger>

			<Popover.Portal>
				<Popover.Content
					align="start"
					sideOffset={4}
					onOpenAutoFocus={event => {
						// Focus the search box rather than the first focusable element.
						event.preventDefault()
						;(event.currentTarget as HTMLElement).querySelector('input')?.focus()
					}}
					className="z-50 w-(--radix-popover-trigger-width) min-w-48 overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
				>
					<div className="flex items-center gap-2 border-b px-2.5">
						<Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
						<input
							value={search}
							onChange={event => {
								setSearch(event.target.value)
								setActiveIndex(0)
							}}
							onKeyDown={handleOnKeyDown}
							placeholder={searchPlaceholder}
							aria-label={searchPlaceholder}
							className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
						/>
					</div>

					{filtered.length === 0 ? (
						<p className="px-3 py-4 text-center text-sm text-muted-foreground">
							No matches
						</p>
					) : (
						<ul
							ref={listRef}
							role="listbox"
							className="max-h-64 overflow-y-auto p-1"
							aria-label={ariaLabel}
						>
							{filtered.map((option, index) => {
								const isSelected = option.value === value

								return (
									<li
										key={option.value}
										role="option"
										aria-selected={isSelected}
										onClick={() => handleOnSelect(option)}
										onMouseMove={() => setActiveIndex(index)}
										className={cn(
											'relative flex cursor-default items-center rounded-md py-1.5 pr-8 pl-2 text-sm select-none',
											index === activeIndex &&
												'bg-accent text-accent-foreground'
										)}
									>
										{option.label}
										{isSelected && (
											<CheckIcon
												className="absolute right-2 size-4"
												aria-hidden
											/>
										)}
									</li>
								)
							})}
						</ul>
					)}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default SearchableSelect
