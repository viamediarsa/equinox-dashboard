// What admins changed in this browser, shown on each partner's page.
export type ChangeLogEntry = {
	id: string
	partner_ref: string
	message: string
	created_at: string
}

export type ChangeLogState = {
	entries: ChangeLogEntry[]
}
