import type { ChangeLogEntry } from '@/redux/types/ChangeLog.type'

export const CHANGE_LOG_ACTIONS = {
	ADD_ENTRY: '[CHANGE_LOG] - ADD_ENTRY',
} as const

export const addChangeLogEntry = (entry: Omit<ChangeLogEntry, 'id' | 'created_at'>) => ({
	type: CHANGE_LOG_ACTIONS.ADD_ENTRY,
	payload: {
		...entry,
		id: crypto.randomUUID(),
		created_at: new Date().toISOString(),
	},
})

export type ChangeLogAction = ReturnType<typeof addChangeLogEntry>
