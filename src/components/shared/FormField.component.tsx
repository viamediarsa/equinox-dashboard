import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

type FormFieldProps = {
	id: string
	label: string
	required?: boolean
	hint?: string
	error?: string
	children: ReactNode
}

function FormField({ id, label, required, hint, error, children }: FormFieldProps) {
	return (
		<div className="space-y-1.5">
			<Label htmlFor={id} className="text-sm font-medium">
				{label}
				{required && <span className="text-critical">*</span>}
			</Label>
			{children}
			{error ? (
				<p className="text-xs text-critical" role="alert">
					{error}
				</p>
			) : (
				hint && <p className="text-xs text-muted-foreground">{hint}</p>
			)}
		</div>
	)
}

export default FormField
