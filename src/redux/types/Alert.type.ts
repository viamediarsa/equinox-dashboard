export type IssueSeverity = 'critical' | 'warning'

export type IssueType =
	| 'low_stock'
	| 'data_integrity'
	| 'success_rate'
	| 'ending_soon'
	| 'stalled'
	| 'high_expiry'
	| 'stock_out'
	| 'provisioning'

export interface Issue {
	id: string
	partner_ref: string
	partner_name: string
	voucher_ref: string
	voucher_name: string
	severity: IssueSeverity
	type: IssueType
	message: string
	metric: string
}

export interface AlertState {
	acknowledged: string[]
}
