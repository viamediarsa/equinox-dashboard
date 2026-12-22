import ChangeLog from '@/components/shared/ChangeLog.component'
import { useListFilter } from '@/hooks/useListFilter'
import type { ChangeLogEntry } from '@/redux/types/ChangeLog.type'

type ChangeLogContainerProps = {
	entries: ChangeLogEntry[]
}

// The change log panel with its own search box.
function ChangeLogContainer({ entries }: ChangeLogContainerProps) {
	const list = useListFilter(entries, { searchText: entry => entry.message })

	return <ChangeLog list={list} />
}

export default ChangeLogContainer
