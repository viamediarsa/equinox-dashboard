import type React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import FormField from '../form-field/FormField.component'

type VoucherStockDialogProps = {
	open: boolean
	voucherName: string
	currentStock: string
	amount: string
	error: string | null
	onOpenChange: (open: boolean) => void
	onAmountChange: (value: string) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function VoucherStockDialog({
	open,
	voucherName,
	currentStock,
	amount,
	error,
	onOpenChange,
	onAmountChange,
	onSubmit,
}: VoucherStockDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={onSubmit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Top up stock — {voucherName}</DialogTitle>
						<DialogDescription>Current stock: {currentStock}</DialogDescription>
					</DialogHeader>

					<FormField
						id="voucher-stock-amount"
						label="Vouchers to add"
						required
						error={error ?? undefined}
					>
						<Input
							id="voucher-stock-amount"
							type="number"
							min={1}
							inputMode="numeric"
							value={amount}
							onChange={event => onAmountChange(event.target.value)}
							aria-invalid={Boolean(error)}
						/>
					</FormField>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit">Top up</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default VoucherStockDialog
