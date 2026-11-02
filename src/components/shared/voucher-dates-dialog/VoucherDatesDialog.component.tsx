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

type VoucherDatesDialogProps = {
	open: boolean
	voucherName: string
	startDate: string
	endDate: string
	error: string | null
	onOpenChange: (open: boolean) => void
	onStartDateChange: (value: string) => void
	onEndDateChange: (value: string) => void
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

function VoucherDatesDialog({
	open,
	voucherName,
	startDate,
	endDate,
	error,
	onOpenChange,
	onStartDateChange,
	onEndDateChange,
	onSubmit,
}: VoucherDatesDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={onSubmit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Edit dates — {voucherName}</DialogTitle>
						<DialogDescription>
							Change when this voucher starts and stops being awarded.
						</DialogDescription>
					</DialogHeader>

					<div className="grid gap-3 sm:grid-cols-2">
						<FormField id="voucher-start" label="Start date" required>
							<Input
								id="voucher-start"
								type="date"
								value={startDate}
								onChange={event => onStartDateChange(event.target.value)}
							/>
						</FormField>
						<FormField id="voucher-end" label="End date" required>
							<Input
								id="voucher-end"
								type="date"
								value={endDate}
								onChange={event => onEndDateChange(event.target.value)}
							/>
						</FormField>
					</div>

					{error && (
						<p className="text-xs text-critical" role="alert">
							{error}
						</p>
					)}

					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button type="submit">Save dates</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default VoucherDatesDialog
