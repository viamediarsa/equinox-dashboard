import { format } from 'date-fns'
import type { StockReportRow } from '@/redux/types/Partner.type'

const formatDateTime = (iso: string | null) =>
	iso ? format(new Date(iso), 'yyyy-MM-dd HH:mm') : ''

const STOCK_REPORT_COLUMNS: { header: string; value: (row: StockReportRow) => string }[] = [
	{ header: 'voucherRef', value: row => row.voucher_ref },
	{ header: 'description', value: row => row.voucher_name },
	{ header: 'voucherGroup', value: row => row.voucher_group },
	{ header: 'voucherValue', value: row => String(row.voucher_value) },
	{ header: 'allocationStatus', value: row => row.allocation_status },
	{ header: 'allocationStart', value: row => formatDateTime(row.allocation_start) },
	{ header: 'allocationEnd', value: row => formatDateTime(row.allocation_end) },
	{ header: 'stockAllocated', value: row => String(row.stock_allocated) },
	{ header: 'stockAvailable', value: row => String(row.stock_available) },
	{ header: 'awarded', value: row => String(row.awarded) },
	{ header: 'provisioned', value: row => String(row.provisioned) },
	{ header: 'redeemed', value: row => String(row.redeemed) },
	{ header: 'redeemPercentage', value: row => row.redeem_percentage.toFixed(2) },
	{ header: 'expired', value: row => String(row.expired) },
	{ header: 'live', value: row => String(row.live) },
	{ header: 'lastProvisioned', value: row => formatDateTime(row.last_provisioned_at) },
	{ header: 'lastRedeemed', value: row => formatDateTime(row.last_redeemed_at) },
]

export class Reports {
	static escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`

	static toStockReportCsv = (rows: StockReportRow[]): string =>
		[
			STOCK_REPORT_COLUMNS.map(column => column.header).join(','),
			...rows.map(row =>
				STOCK_REPORT_COLUMNS.map(column => Reports.escapeCsv(column.value(row))).join(',')
			),
		].join('\n')

	static stockReportFilename = (partnerName: string) =>
		`${partnerName}_stock_report_${format(new Date(), 'yyyy-MM-dd')}.csv`

	static downloadCsv = (content: string, filename: string) => {
		const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8;' }))
		const link = document.createElement('a')

		link.href = url
		link.download = filename
		document.body.appendChild(link)
		link.click()
		link.remove()
		URL.revokeObjectURL(url)
	}
}
