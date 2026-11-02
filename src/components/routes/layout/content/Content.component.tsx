import type React from 'react'
import { ChevronDown, Download, Eraser, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import PageHeader from '@/components/shared/page-header/PageHeader.component'
import ConfirmDialog from '@/components/shared/confirm-dialog/ConfirmDialog.component'
import {
	ELEMENT_LIBRARY,
	type CanvasElement,
	type ElementContent,
	type ElementStyle,
	type ElementType,
	type ExportFormat,
	type LayerMove,
} from '@/containers/routes/layout/content/Content.helper'
import CanvasStage from './CanvasStage.component'
import PropertiesPanel from './PropertiesPanel.component'

type ContentProps = {
	canvasRef: React.RefObject<HTMLDivElement | null>
	elements: CanvasElement[]
	selectedElement: CanvasElement | null
	isSnapping: boolean
	gridSize: number
	isExporting: boolean
	isClearOpen: boolean
	onAddElement: (type: ElementType) => void
	onSelect: (id: string | null) => void
	onMove: (id: string, x: number, y: number) => void
	onResize: (id: string, x: number, y: number, width: number, height: number) => void
	onStyleChange: <K extends keyof ElementStyle>(key: K, value: ElementStyle[K]) => void
	onPositionChange: (key: 'x' | 'y', value: number) => void
	onContentChange: <K extends keyof ElementContent>(key: K, value: ElementContent[K]) => void
	onImageUpload: (file: File, onLoad: (dataUrl: string) => void) => void
	onLayerMove: (move: LayerMove) => void
	onDuplicate: () => void
	onDelete: () => void
	onSnappingChange: (value: boolean) => void
	onGridSizeChange: (value: number) => void
	onExport: (format: ExportFormat) => void
	onClearClick: () => void
	onClearOpenChange: (open: boolean) => void
	onConfirmClear: () => void
}

const EXPORT_OPTIONS: { format: ExportFormat; label: string }[] = [
	{ format: 'png-transparent', label: 'PNG (transparent)' },
	{ format: 'png', label: 'PNG (white background)' },
	{ format: 'jpeg', label: 'JPEG' },
	{ format: 'html', label: 'HTML' },
]

function Content({
	canvasRef,
	elements,
	selectedElement,
	isSnapping,
	gridSize,
	isExporting,
	isClearOpen,
	onAddElement,
	onSelect,
	onMove,
	onResize,
	onStyleChange,
	onPositionChange,
	onContentChange,
	onImageUpload,
	onLayerMove,
	onDuplicate,
	onDelete,
	onSnappingChange,
	onGridSizeChange,
	onExport,
	onClearClick,
	onClearOpenChange,
	onConfirmClear,
}: ContentProps) {
	return (
		<>
			<PageHeader
				title="Content"
				subtitle="Design adverts and promo banners · your draft is saved in this browser"
				actions={
					<>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button>
									<Plus aria-hidden />
									Add element
									<ChevronDown aria-hidden />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-56">
								{(['basic', 'premade'] as const).map((category, index) => (
									<div key={category}>
										{index > 0 && <DropdownMenuSeparator />}
										<DropdownMenuLabel className="text-xs text-muted-foreground capitalize">
											{category}
										</DropdownMenuLabel>
										{ELEMENT_LIBRARY.filter(
											item => item.category === category
										).map(item => (
											<DropdownMenuItem
												key={item.type}
												onSelect={() => onAddElement(item.type)}
											>
												<item.icon aria-hidden />
												{item.label}
											</DropdownMenuItem>
										))}
									</div>
								))}
							</DropdownMenuContent>
						</DropdownMenu>

						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant="outline"
									disabled={elements.length === 0 || isExporting}
								>
									<Download aria-hidden />
									{isExporting ? 'Exporting…' : 'Export'}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								{EXPORT_OPTIONS.map(option => (
									<DropdownMenuItem
										key={option.format}
										onSelect={() => onExport(option.format)}
									>
										{option.label}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>

						<Button
							variant="ghost"
							disabled={elements.length === 0}
							onClick={onClearClick}
						>
							<Eraser aria-hidden />
							Clear
						</Button>
					</>
				}
			/>

			<div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
				<div className="flex items-center gap-2">
					<Switch
						id="snap-to-grid"
						checked={isSnapping}
						onCheckedChange={onSnappingChange}
					/>
					<Label htmlFor="snap-to-grid">Snap to grid</Label>
				</div>
				{isSnapping && (
					<div className="flex items-center gap-2">
						<Label htmlFor="grid-size" className="text-muted-foreground">
							Grid size
						</Label>
						<Input
							id="grid-size"
							type="number"
							min={5}
							max={50}
							value={gridSize}
							onChange={event =>
								onGridSizeChange(
									Math.min(50, Math.max(5, Number(event.target.value) || 10))
								)
							}
							className="h-8 w-20"
						/>
					</div>
				)}
				<p className="text-xs text-muted-foreground">
					{elements.length} elements · drag to move, corners to resize, Delete to remove
				</p>
			</div>

			<div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
				<CanvasStage
					canvasRef={canvasRef}
					elements={elements}
					selectedId={selectedElement?.id ?? null}
					isSnapping={isSnapping}
					gridSize={gridSize}
					onSelect={onSelect}
					onMove={onMove}
					onResize={onResize}
				/>

				{selectedElement ? (
					<PropertiesPanel
						key={selectedElement.id}
						element={selectedElement}
						onClose={() => onSelect(null)}
						onStyleChange={onStyleChange}
						onPositionChange={onPositionChange}
						onContentChange={onContentChange}
						onImageUpload={onImageUpload}
						onLayerMove={onLayerMove}
						onDuplicate={onDuplicate}
						onDelete={onDelete}
					/>
				) : (
					<aside className="hidden rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground xl:block">
						Select an element on the canvas to edit its content, layout, typography and
						effects.
					</aside>
				)}
			</div>

			<ConfirmDialog
				open={isClearOpen}
				title="Clear the canvas?"
				description="Every element on the canvas will be removed."
				confirmLabel="Clear canvas"
				onOpenChange={onClearOpenChange}
				onConfirm={onConfirmClear}
			/>
		</>
	)
}

export default Content
