import type React from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import SearchableSelect from '@/components/shared/searchable-select/SearchableSelect.component'

type FieldProps = {
	id: string
	label: string
	children: React.ReactNode
}

export function Field({ id, label, children }: FieldProps) {
	return (
		<div className="space-y-1">
			<Label htmlFor={id} className="text-xs text-muted-foreground">
				{label}
			</Label>
			{children}
		</div>
	)
}

type NumberFieldProps = {
	id: string
	label: string
	value: number
	min?: number
	max?: number
	step?: number
	onChange: (value: number) => void
}

export function NumberField({ id, label, value, min, max, step = 1, onChange }: NumberFieldProps) {
	return (
		<Field id={id} label={label}>
			<Input
				id={id}
				type="number"
				min={min}
				max={max}
				step={step}
				value={Number.isFinite(value) ? value : 0}
				onChange={event => {
					const next = Number(event.target.value)
					if (Number.isFinite(next)) onChange(next)
				}}
				className="h-8"
			/>
		</Field>
	)
}

type TextFieldProps = {
	id: string
	label: string
	value: string
	placeholder?: string
	onChange: (value: string) => void
}

export function TextField({ id, label, value, placeholder, onChange }: TextFieldProps) {
	return (
		<Field id={id} label={label}>
			<Input
				id={id}
				value={value}
				placeholder={placeholder}
				onChange={event => onChange(event.target.value)}
				className="h-8"
			/>
		</Field>
	)
}

type ColorFieldProps = {
	id: string
	label: string
	value: string
	onChange: (value: string) => void
}

const toHex = (value: string) => (/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff')

export function ColorField({ id, label, value, onChange }: ColorFieldProps) {
	return (
		<Field id={id} label={label}>
			<div className="flex gap-1.5">
				<input
					type="color"
					aria-label={`${label} picker`}
					value={toHex(value)}
					onChange={event => onChange(event.target.value)}
					className="h-8 w-9 shrink-0 cursor-pointer rounded-md border bg-transparent p-0.5"
				/>
				<Input
					id={id}
					value={value}
					onChange={event => onChange(event.target.value)}
					className="h-8 font-mono text-xs"
				/>
			</div>
		</Field>
	)
}

type SelectFieldProps<T extends string> = {
	id: string
	label: string
	value: T
	options: { value: T; label: string }[]
	onChange: (value: T) => void
}

export function SelectField<T extends string>({
	id,
	label,
	value,
	options,
	onChange,
}: SelectFieldProps<T>) {
	return (
		<Field id={id} label={label}>
			<SearchableSelect
				id={id}
				size="sm"
				className="w-full"
				value={value}
				options={options}
				onValueChange={next => onChange(next as T)}
			/>
		</Field>
	)
}

type ImageFieldProps = {
	id: string
	label: string
	value: string
	onChange: (value: string) => void
	onUpload: (file: File, onLoad: (dataUrl: string) => void) => void
}

export function ImageField({ id, label, value, onChange, onUpload }: ImageFieldProps) {
	return (
		<Field id={id} label={label}>
			<Input
				id={id}
				value={value.startsWith('data:') ? 'Uploaded image' : value}
				placeholder="https://… or upload"
				onChange={event => onChange(event.target.value)}
				className="h-8"
			/>
			<input
				type="file"
				accept="image/*"
				aria-label={`Upload ${label.toLowerCase()}`}
				onChange={event => {
					const file = event.target.files?.[0]
					if (file) onUpload(file, onChange)
					event.target.value = ''
				}}
				className="block w-full text-xs text-muted-foreground file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-2 file:py-1 file:text-xs file:font-medium"
			/>
		</Field>
	)
}

type ListFieldProps = {
	id: string
	label: string
	values: string[]
	onChange: (values: string[]) => void
}

export function ListField({ id, label, values, onChange }: ListFieldProps) {
	return (
		<Field id={id} label={`${label} (one per line)`}>
			<textarea
				id={id}
				rows={4}
				value={values.join('\n')}
				onChange={event => onChange(event.target.value.split('\n'))}
				className="w-full rounded-md border bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			/>
		</Field>
	)
}
