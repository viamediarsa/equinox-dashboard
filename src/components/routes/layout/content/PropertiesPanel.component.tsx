import { ArrowDown, ArrowUp, BringToFront, Copy, SendToBack, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
	FONT_FAMILIES,
	FONT_WEIGHTS,
	ELEMENT_LIBRARY,
	type CanvasElement,
	type ElementContent,
	type ElementStyle,
	type LayerMove,
} from '@/containers/routes/layout/content/Content.helper'
import ContentFields from './ContentFields.component'
import { ColorField, NumberField, SelectField } from './PropertyFields.component'

type PropertiesPanelProps = {
	element: CanvasElement
	onClose: () => void
	onStyleChange: <K extends keyof ElementStyle>(key: K, value: ElementStyle[K]) => void
	onPositionChange: (key: 'x' | 'y', value: number) => void
	onContentChange: <K extends keyof ElementContent>(key: K, value: ElementContent[K]) => void
	onImageUpload: (file: File, onLoad: (dataUrl: string) => void) => void
	onLayerMove: (move: LayerMove) => void
	onDuplicate: () => void
	onDelete: () => void
}

const LAYER_ACTIONS: { move: LayerMove; label: string; icon: typeof ArrowUp }[] = [
	{ move: 'front', label: 'Bring to front', icon: BringToFront },
	{ move: 'back', label: 'Send to back', icon: SendToBack },
	{ move: 'forward', label: 'Forward', icon: ArrowUp },
	{ move: 'backward', label: 'Backward', icon: ArrowDown },
]

function PropertiesPanel({
	element,
	onClose,
	onStyleChange,
	onPositionChange,
	onContentChange,
	onImageUpload,
	onLayerMove,
	onDuplicate,
	onDelete,
}: PropertiesPanelProps) {
	const { style } = element
	const label = ELEMENT_LIBRARY.find(item => item.type === element.type)?.label ?? element.type
	const hasText = !['image', 'video'].includes(element.type)

	return (
		<aside className="rounded-xl border bg-card p-4">
			<div className="mb-3 flex items-center justify-between">
				<div>
					<h2 className="text-sm font-semibold">{label}</h2>
					<p className="text-xs text-muted-foreground">Element settings</p>
				</div>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Close settings"
					onClick={onClose}
				>
					<X aria-hidden />
				</Button>
			</div>

			<Tabs defaultValue="content">
				<TabsList className="w-full">
					<TabsTrigger value="content">Content</TabsTrigger>
					<TabsTrigger value="layout">Layout</TabsTrigger>
					{hasText && <TabsTrigger value="type">Type</TabsTrigger>}
					<TabsTrigger value="effects">Effects</TabsTrigger>
				</TabsList>

				<TabsContent value="content" className="mt-3 space-y-3">
					<ContentFields
						element={element}
						onChange={onContentChange}
						onImageUpload={onImageUpload}
					/>
				</TabsContent>

				<TabsContent value="layout" className="mt-3 space-y-3">
					<div className="grid grid-cols-2 gap-2">
						<NumberField
							id="layout-x"
							label="X"
							value={element.x}
							onChange={value => onPositionChange('x', value)}
						/>
						<NumberField
							id="layout-y"
							label="Y"
							value={element.y}
							onChange={value => onPositionChange('y', value)}
						/>
						<NumberField
							id="layout-width"
							label="Width"
							min={24}
							value={style.width}
							onChange={value => onStyleChange('width', Math.max(24, value))}
						/>
						<NumberField
							id="layout-height"
							label="Height"
							min={24}
							value={style.height}
							onChange={value => onStyleChange('height', Math.max(24, value))}
						/>
						<NumberField
							id="layout-padding"
							label="Padding"
							min={0}
							value={style.padding}
							onChange={value => onStyleChange('padding', Math.max(0, value))}
						/>
						<NumberField
							id="layout-radius"
							label="Corner radius"
							min={0}
							value={style.borderRadius}
							onChange={value => onStyleChange('borderRadius', Math.max(0, value))}
						/>
					</div>
					<ColorField
						id="layout-background"
						label="Background"
						value={style.backgroundColor}
						onChange={value => onStyleChange('backgroundColor', value)}
					/>
					<div className="grid grid-cols-2 gap-2">
						<NumberField
							id="layout-border-width"
							label="Border width"
							min={0}
							value={style.borderWidth}
							onChange={value => onStyleChange('borderWidth', Math.max(0, value))}
						/>
						<SelectField
							id="layout-border-style"
							label="Border style"
							value={style.borderStyle}
							options={[
								{ value: 'none', label: 'None' },
								{ value: 'solid', label: 'Solid' },
								{ value: 'dashed', label: 'Dashed' },
								{ value: 'dotted', label: 'Dotted' },
							]}
							onChange={value => onStyleChange('borderStyle', value)}
						/>
					</div>
					<ColorField
						id="layout-border-color"
						label="Border colour"
						value={style.borderColor}
						onChange={value => onStyleChange('borderColor', value)}
					/>
					{element.type === 'image' && (
						<SelectField
							id="layout-fit"
							label="Image fit"
							value={style.objectFit}
							options={[
								{ value: 'cover', label: 'Cover' },
								{ value: 'contain', label: 'Contain' },
								{ value: 'fill', label: 'Stretch' },
							]}
							onChange={value => onStyleChange('objectFit', value)}
						/>
					)}
				</TabsContent>

				{hasText && (
					<TabsContent value="type" className="mt-3 space-y-3">
						<ColorField
							id="type-color"
							label="Text colour"
							value={style.color}
							onChange={value => onStyleChange('color', value)}
						/>
						<SelectField
							id="type-family"
							label="Font family"
							value={style.fontFamily}
							options={FONT_FAMILIES.map(font => ({ value: font, label: font }))}
							onChange={value => onStyleChange('fontFamily', value)}
						/>
						<div className="grid grid-cols-2 gap-2">
							<NumberField
								id="type-size"
								label="Size"
								min={8}
								value={style.fontSize}
								onChange={value => onStyleChange('fontSize', Math.max(8, value))}
							/>
							<SelectField
								id="type-weight"
								label="Weight"
								value={String(style.fontWeight)}
								options={FONT_WEIGHTS.map(weight => ({
									value: String(weight),
									label: String(weight),
								}))}
								onChange={value => onStyleChange('fontWeight', Number(value))}
							/>
							<NumberField
								id="type-spacing"
								label="Letter spacing"
								step={0.5}
								value={style.letterSpacing}
								onChange={value => onStyleChange('letterSpacing', value)}
							/>
							<NumberField
								id="type-line"
								label="Line height"
								step={0.1}
								min={0.8}
								value={style.lineHeight}
								onChange={value => onStyleChange('lineHeight', value)}
							/>
						</div>
						<div className="grid grid-cols-2 gap-2">
							<SelectField
								id="type-transform"
								label="Transform"
								value={style.textTransform}
								options={[
									{ value: 'none', label: 'None' },
									{ value: 'uppercase', label: 'UPPERCASE' },
									{ value: 'lowercase', label: 'lowercase' },
									{ value: 'capitalize', label: 'Capitalize' },
								]}
								onChange={value => onStyleChange('textTransform', value)}
							/>
							<SelectField
								id="type-align"
								label="Align"
								value={style.textAlign}
								options={[
									{ value: 'left', label: 'Left' },
									{ value: 'center', label: 'Centre' },
									{ value: 'right', label: 'Right' },
								]}
								onChange={value => onStyleChange('textAlign', value)}
							/>
						</div>
					</TabsContent>
				)}

				<TabsContent value="effects" className="mt-3 space-y-3">
					<NumberField
						id="effects-opacity"
						label="Opacity (0–1)"
						min={0}
						max={1}
						step={0.05}
						value={style.opacity}
						onChange={value =>
							onStyleChange('opacity', Math.min(1, Math.max(0, value)))
						}
					/>
					<NumberField
						id="effects-shadow"
						label="Shadow blur"
						min={0}
						value={style.shadowBlur}
						onChange={value => onStyleChange('shadowBlur', Math.max(0, value))}
					/>
					<ColorField
						id="effects-shadow-color"
						label="Shadow colour"
						value={style.shadowColor}
						onChange={value => onStyleChange('shadowColor', value)}
					/>
				</TabsContent>
			</Tabs>

			<div className="mt-5 space-y-2">
				<p className="text-xs font-semibold">Layer</p>
				<div className="grid grid-cols-2 gap-1.5">
					{LAYER_ACTIONS.map(action => (
						<Button
							key={action.move}
							variant="outline"
							size="sm"
							onClick={() => onLayerMove(action.move)}
						>
							<action.icon aria-hidden />
							{action.label}
						</Button>
					))}
				</div>
				<div className="grid grid-cols-2 gap-1.5 pt-1">
					<Button variant="outline" size="sm" onClick={onDuplicate}>
						<Copy aria-hidden />
						Duplicate
					</Button>
					<Button variant="destructive" size="sm" onClick={onDelete}>
						<Trash2 aria-hidden />
						Delete
					</Button>
				</div>
			</div>
		</aside>
	)
}

export default PropertiesPanel
