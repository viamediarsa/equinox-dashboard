import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type {
	CanvasElement,
	ChartType,
	CountdownFormat,
	ElementContent,
	GridCellKind,
} from '@/containers/routes/layout/content/Content.helper'
import {
	ImageField,
	ListField,
	NumberField,
	SelectField,
	TextField,
} from './PropertyFields.component'

type ContentFieldsProps = {
	element: CanvasElement
	onChange: <K extends keyof ElementContent>(key: K, value: ElementContent[K]) => void
	onImageUpload: (file: File, onLoad: (dataUrl: string) => void) => void
}

const CHART_TYPES: { value: ChartType; label: string }[] = [
	{ value: 'bar', label: 'Bar' },
	{ value: 'line', label: 'Line' },
	{ value: 'area', label: 'Area' },
	{ value: 'pie', label: 'Pie' },
	{ value: 'radar', label: 'Radar' },
]

const COUNTDOWN_FORMATS: { value: CountdownFormat; label: string }[] = [
	{ value: 'HH:mm:ss', label: 'Hours : minutes : seconds' },
	{ value: 'DD:HH:mm', label: 'Days : hours : minutes' },
	{ value: 'verbose', label: '1d 2h 3m 4s' },
]

const CELL_KINDS: { value: GridCellKind; label: string }[] = [
	{ value: 'empty', label: 'Empty' },
	{ value: 'text', label: 'Text' },
	{ value: 'image', label: 'Image' },
	{ value: 'video', label: 'Video' },
]

const toLocalInput = (iso: string) => {
	const date = new Date(iso)
	const offset = date.getTimezoneOffset() * 60_000
	return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function ContentFields({ element, onChange, onImageUpload }: ContentFieldsProps) {
	const { content } = element
	const field = (key: keyof ElementContent, label: string, placeholder?: string) => (
		<TextField
			id={`content-${key}`}
			label={label}
			placeholder={placeholder}
			value={String(content[key] ?? '')}
			onChange={value => onChange(key, value)}
		/>
	)

	switch (element.type) {
		case 'text':
		case 'button':
		case 'sale-banner':
		case 'cta-button':
			return field('text', element.type === 'text' ? 'Text' : 'Label')

		case 'image':
			return (
				<ImageField
					id="content-src"
					label="Image"
					value={content.src ?? ''}
					onChange={value => onChange('src', value)}
					onUpload={onImageUpload}
				/>
			)

		case 'video':
			return field('src', 'Video URL', 'YouTube or Vimeo link')

		case 'grid': {
			const cells = content.cells ?? []

			return (
				<div className="space-y-3">
					<div className="grid grid-cols-2 gap-2">
						<NumberField
							id="grid-columns"
							label="Columns"
							min={1}
							max={6}
							value={content.columns ?? 1}
							onChange={value => onChange('columns', Math.min(6, Math.max(1, value)))}
						/>
						<NumberField
							id="grid-rows"
							label="Rows"
							min={1}
							max={6}
							value={content.rows ?? 1}
							onChange={value => onChange('rows', Math.min(6, Math.max(1, value)))}
						/>
					</div>
					{cells.map((cell, index) => {
						const updateCell = (next: Partial<typeof cell>) =>
							onChange(
								'cells',
								cells.map((item, cellIndex) =>
									cellIndex === index ? { ...item, ...next } : item
								)
							)

						return (
							<div key={index} className="space-y-2 rounded-md border p-2">
								<SelectField
									id={`cell-${index}-kind`}
									label={`Cell ${index + 1}`}
									value={cell.kind}
									options={CELL_KINDS}
									onChange={kind => updateCell({ kind, value: '' })}
								/>
								{cell.kind === 'image' && (
									<ImageField
										id={`cell-${index}-image`}
										label="Image"
										value={cell.value}
										onChange={value => updateCell({ value })}
										onUpload={onImageUpload}
									/>
								)}
								{(cell.kind === 'text' || cell.kind === 'video') && (
									<TextField
										id={`cell-${index}-value`}
										label={cell.kind === 'text' ? 'Text' : 'Video URL'}
										value={cell.value}
										onChange={value => updateCell({ value })}
									/>
								)}
							</div>
						)
					})}
				</div>
			)
		}

		case 'product-card':
			return (
				<div className="space-y-2">
					<ImageField
						id="content-src"
						label="Product image"
						value={content.src ?? ''}
						onChange={value => onChange('src', value)}
						onUpload={onImageUpload}
					/>
					{field('title', 'Title')}
					{field('price', 'Price')}
					{field('description', 'Description')}
				</div>
			)

		case 'testimonial':
			return (
				<div className="space-y-2">
					{field('quote', 'Quote')}
					{field('author', 'Author name')}
					{field('role', 'Role / position')}
				</div>
			)

		case 'countdown':
			return (
				<div className="space-y-2">
					{field('title', 'Title')}
					<div className="space-y-1">
						<Label htmlFor="content-end" className="text-xs text-muted-foreground">
							Ends at
						</Label>
						<Input
							id="content-end"
							type="datetime-local"
							className="h-8"
							value={toLocalInput(content.endDate ?? new Date().toISOString())}
							onChange={event =>
								event.target.value &&
								onChange('endDate', new Date(event.target.value).toISOString())
							}
						/>
					</div>
					<SelectField
						id="content-format"
						label="Time format"
						value={content.timeFormat ?? 'HH:mm:ss'}
						options={COUNTDOWN_FORMATS}
						onChange={value => onChange('timeFormat', value)}
					/>
				</div>
			)

		case 'stats': {
			const data = content.data ?? []

			return (
				<div className="space-y-2">
					{field('title', 'Title')}
					<SelectField
						id="content-chart"
						label="Chart type"
						value={content.chartType ?? 'bar'}
						options={CHART_TYPES}
						onChange={value => onChange('chartType', value)}
					/>
					<p className="pt-1 text-xs text-muted-foreground">Data points</p>
					{data.map((point, index) => (
						<div key={index} className="flex items-center gap-1.5">
							<Input
								aria-label={`Label ${index + 1}`}
								value={point.label}
								className="h-8"
								onChange={event =>
									onChange(
										'data',
										data.map((item, itemIndex) =>
											itemIndex === index
												? { ...item, label: event.target.value }
												: item
										)
									)
								}
							/>
							<Input
								aria-label={`Value ${index + 1}`}
								type="number"
								value={point.value}
								className="h-8 w-20"
								onChange={event =>
									onChange(
										'data',
										data.map((item, itemIndex) =>
											itemIndex === index
												? {
														...item,
														value: Number(event.target.value) || 0,
													}
												: item
										)
									)
								}
							/>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label={`Remove data point ${index + 1}`}
								onClick={() =>
									onChange(
										'data',
										data.filter((_, itemIndex) => itemIndex !== index)
									)
								}
							>
								<Trash2 aria-hidden />
							</Button>
						</div>
					))}
					<Button
						variant="outline"
						size="sm"
						onClick={() => onChange('data', [...data, { label: 'New', value: 0 }])}
					>
						<Plus aria-hidden />
						Add data point
					</Button>
				</div>
			)
		}

		case 'feature-list':
			return (
				<div className="space-y-2">
					{field('title', 'Title')}
					<ListField
						id="content-features"
						label="Features"
						values={content.features ?? []}
						onChange={values => onChange('features', values)}
					/>
				</div>
			)

		case 'social-proof':
			return (
				<div className="space-y-2">
					<ImageField
						id="content-src"
						label="Avatar"
						value={content.src ?? ''}
						onChange={value => onChange('src', value)}
						onUpload={onImageUpload}
					/>
					{field('name', 'Name')}
					{field('platform', 'Platform')}
					{field('text', 'Testimonial text')}
					<div className="flex items-center gap-2 pt-1">
						<Switch
							id="content-verified"
							checked={Boolean(content.verified)}
							onCheckedChange={checked => onChange('verified', checked)}
						/>
						<Label htmlFor="content-verified" className="text-xs">
							Verified account
						</Label>
					</div>
				</div>
			)

		case 'pricing-card':
			return (
				<div className="space-y-2">
					{field('tier', 'Tier name')}
					{field('price', 'Price')}
					{field('period', 'Period')}
					<ListField
						id="content-features"
						label="Features"
						values={content.features ?? []}
						onChange={values => onChange('features', values)}
					/>
					{field('ctaText', 'CTA button text')}
				</div>
			)

		default:
			return null
	}
}

export default ContentFields
