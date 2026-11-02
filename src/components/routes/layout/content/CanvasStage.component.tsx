import type React from 'react'
import { cn } from '@/lib/utils'
import {
	CANVAS_HEIGHT,
	CANVAS_WIDTH,
	type CanvasElement,
} from '@/containers/routes/layout/content/Content.helper'
import ElementRenderer, { toElementCss } from './ElementRenderer.component'

type Corner = 'nw' | 'ne' | 'sw' | 'se'

type CanvasStageProps = {
	canvasRef: React.RefObject<HTMLDivElement | null>
	elements: CanvasElement[]
	selectedId: string | null
	isSnapping: boolean
	gridSize: number
	onSelect: (id: string | null) => void
	onMove: (id: string, x: number, y: number) => void
	onResize: (id: string, x: number, y: number, width: number, height: number) => void
}

const CORNERS: { corner: Corner; className: string }[] = [
	{ corner: 'nw', className: '-left-1.5 -top-1.5 cursor-nwse-resize' },
	{ corner: 'ne', className: '-right-1.5 -top-1.5 cursor-nesw-resize' },
	{ corner: 'sw', className: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
	{ corner: 'se', className: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
]

function CanvasStage({
	canvasRef,
	elements,
	selectedId,
	isSnapping,
	gridSize,
	onSelect,
	onMove,
	onResize,
}: CanvasStageProps) {
	const startPointer = (
		event: React.PointerEvent,
		element: CanvasElement,
		mode: 'move' | Corner
	) => {
		event.preventDefault()
		event.stopPropagation()
		onSelect(element.id)

		const start = {
			pointerX: event.clientX,
			pointerY: event.clientY,
			x: element.x,
			y: element.y,
			width: element.style.width,
			height: element.style.height,
		}

		const handleMove = (moveEvent: PointerEvent) => {
			const dx = moveEvent.clientX - start.pointerX
			const dy = moveEvent.clientY - start.pointerY

			if (mode === 'move') {
				onMove(element.id, start.x + dx, start.y + dy)
				return
			}

			const growsLeft = mode === 'nw' || mode === 'sw'
			const growsUp = mode === 'nw' || mode === 'ne'

			onResize(
				element.id,
				growsLeft ? start.x + dx : start.x,
				growsUp ? start.y + dy : start.y,
				growsLeft ? start.width - dx : start.width + dx,
				growsUp ? start.height - dy : start.height + dy
			)
		}

		const handleUp = () => {
			window.removeEventListener('pointermove', handleMove)
			window.removeEventListener('pointerup', handleUp)
		}

		window.addEventListener('pointermove', handleMove)
		window.addEventListener('pointerup', handleUp)
	}

	return (
		<div className="overflow-auto rounded-xl border bg-muted/40 p-3">
			<div
				ref={canvasRef}
				role="application"
				aria-label="Advert canvas"
				onPointerDown={() => onSelect(null)}
				className="relative mx-auto bg-white shadow-sm"
				style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
			>
				{isSnapping && (
					<div
						data-export-ignore="true"
						className="pointer-events-none absolute inset-0"
						style={{
							backgroundImage:
								'linear-gradient(to right, rgba(44,124,120,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(44,124,120,0.12) 1px, transparent 1px)',
							backgroundSize: `${gridSize}px ${gridSize}px`,
						}}
					/>
				)}

				{elements.length === 0 && (
					<p
						data-export-ignore="true"
						className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-slate-400"
					>
						Add an element to start designing
					</p>
				)}

				{elements.map((element, index) => {
					const isSelected = element.id === selectedId

					return (
						<div
							key={element.id}
							className="absolute"
							style={{ left: element.x, top: element.y, zIndex: index + 1 }}
						>
							<div style={toElementCss(element.style)}>
								<ElementRenderer element={element} />
							</div>

							{/* Captures drags so iframes and charts inside elements don't swallow them. */}
							<div
								data-export-ignore="true"
								onPointerDown={event => startPointer(event, element, 'move')}
								className={cn(
									'absolute inset-0 cursor-move',
									isSelected
										? 'outline-2 outline-offset-1 outline-primary'
										: 'hover:outline-1 hover:outline-dashed hover:outline-primary/60'
								)}
							>
								{isSelected &&
									CORNERS.map(({ corner, className }) => (
										<span
											key={corner}
											onPointerDown={event =>
												startPointer(event, element, corner)
											}
											className={cn(
												'absolute size-3 rounded-full border-2 border-white bg-primary shadow',
												className
											)}
										/>
									))}
							</div>
						</div>
					)
				})}
			</div>
		</div>
	)
}

export default CanvasStage
