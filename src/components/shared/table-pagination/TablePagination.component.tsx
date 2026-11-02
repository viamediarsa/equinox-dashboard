import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'

export const PAGE_SIZE_OPTIONS = [5, 10, 25]

type TablePaginationProps = {
	page: number
	pageSize: number
	total: number
	onPageChange: (page: number) => void
	onPageSizeChange: (pageSize: number) => void
}

function TablePagination({
	page,
	pageSize,
	total,
	onPageChange,
	onPageSizeChange,
}: TablePaginationProps) {
	const pageCount = Math.max(1, Math.ceil(total / pageSize))
	const first = total === 0 ? 0 : page * pageSize + 1
	const last = Math.min(total, (page + 1) * pageSize)

	return (
		<div className="flex flex-wrap items-center justify-end gap-3 border-t px-4 py-2.5 text-xs text-muted-foreground">
			<div className="flex items-center gap-2">
				<span>Rows per page</span>
				<SearchableSelect
					size="sm"
					className="w-16"
					aria-label="Rows per page"
					value={String(pageSize)}
					options={PAGE_SIZE_OPTIONS.map(option => ({
						value: String(option),
						label: String(option),
					}))}
					onValueChange={value => onPageSizeChange(Number(value))}
				/>
			</div>
			<span className="font-mono">
				{first}–{last} of {total}
			</span>
			<div className="flex gap-1">
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Previous page"
					disabled={page === 0}
					onClick={() => onPageChange(page - 1)}
				>
					<ChevronLeft aria-hidden />
				</Button>
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Next page"
					disabled={page >= pageCount - 1}
					onClick={() => onPageChange(page + 1)}
				>
					<ChevronRight aria-hidden />
				</Button>
			</div>
		</div>
	)
}

export default TablePagination
