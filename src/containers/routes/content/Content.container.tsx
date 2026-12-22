import { useEffect, useRef, useState } from 'react'
import { toJpeg, toPng } from 'html-to-image'
import Content from '@/components/routes/content/Content.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useStore } from 'react-redux'
import { useAppSelector } from '@/hooks/useAppSelector'
import { setCanvasElements } from '@/redux/actions/Content.action'
import type { RootState } from '@/redux/types/Root.type'
import { addSystemNotification } from '@/redux/actions/Notification.action'
import {
	CANVAS_HEIGHT,
	CANVAS_WIDTH,
	MIN_ELEMENT_SIZE,
	buildExportHtml,
	clampPosition,
	createElement,
	getElementsBounds,
	moveLayer,
	resizeGridCells,
	snap,
	type CanvasElement,
	type ElementContent,
	type ElementStyle,
	type ElementType,
	type ExportFormat,
	type LayerMove,
} from './Content.helper'

const downloadUrl = (url: string, filename: string) => {
	const link = document.createElement('a')
	link.href = url
	link.download = filename
	document.body.appendChild(link)
	link.click()
	link.remove()
}

function ContentContainer() {
	const dispatch = useAppDispatch()
	const canvasRef = useRef<HTMLDivElement>(null)

	// The canvas lives in the content slice, which redux-persist saves.
	const store = useStore<RootState>()
	const elements = useAppSelector(state => state.content.elements)

	// Like a useState setter. An update function gets the latest canvas from the store, so
	// handlers created earlier (e.g. the keyboard listener) never work on a stale copy.
	const setElements = (next: CanvasElement[] | ((current: CanvasElement[]) => CanvasElement[])) =>
		dispatch(
			setCanvasElements(
				typeof next === 'function' ? next(store.getState().content.elements) : next
			)
		)

	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [isSnapping, setIsSnapping] = useState(false)
	const [gridSize, setGridSize] = useState(10)
	const [isExporting, setIsExporting] = useState(false)
	const [isClearOpen, setIsClearOpen] = useState(false)

	const selectedElement = elements.find(element => element.id === selectedId) ?? null

	const updateElement = (id: string, update: (element: CanvasElement) => CanvasElement) => {
		setElements(current =>
			current.map(element => (element.id === id ? update(element) : element))
		)
	}

	const handleOnDeleteElement = (id: string) => {
		setElements(current => current.filter(element => element.id !== id))
		setSelectedId(current => (current === id ? null : current))
	}

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const target = event.target as HTMLElement
			const isTyping =
				['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable

			if (!selectedId || isTyping) return
			if (event.key === 'Delete' || event.key === 'Backspace') {
				event.preventDefault()
				handleOnDeleteElement(selectedId)
			}
			if (event.key === 'Escape') setSelectedId(null)
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => window.removeEventListener('keydown', handleKeyDown)
		// handleOnDeleteElement reads the latest canvas from the store, so it is never stale.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedId])

	const handleOnAddElement = (type: ElementType) => {
		const element = createElement(type, elements.length)
		setElements(current => [...current, element])
		setSelectedId(element.id)
	}

	const handleOnMove = (id: string, x: number, y: number) => {
		updateElement(id, element => ({
			...element,
			...clampPosition(element, snap(x, gridSize, isSnapping), snap(y, gridSize, isSnapping)),
		}))
	}

	const handleOnResize = (id: string, x: number, y: number, width: number, height: number) => {
		updateElement(id, element => {
			const nextX = Math.max(0, snap(x, gridSize, isSnapping))
			const nextY = Math.max(0, snap(y, gridSize, isSnapping))

			return {
				...element,
				x: nextX,
				y: nextY,
				style: {
					...element.style,
					width: Math.min(
						Math.max(MIN_ELEMENT_SIZE, snap(width, gridSize, isSnapping)),
						CANVAS_WIDTH - nextX
					),
					height: Math.min(
						Math.max(MIN_ELEMENT_SIZE, snap(height, gridSize, isSnapping)),
						CANVAS_HEIGHT - nextY
					),
				},
			}
		})
	}

	const handleOnStyleChange = <K extends keyof ElementStyle>(key: K, value: ElementStyle[K]) => {
		if (!selectedId) return
		updateElement(selectedId, element => ({
			...element,
			style: { ...element.style, [key]: value },
		}))
	}

	const handleOnPositionChange = (key: 'x' | 'y', value: number) => {
		if (!selectedId) return
		updateElement(selectedId, element => {
			const position = clampPosition(
				element,
				key === 'x' ? value : element.x,
				key === 'y' ? value : element.y
			)
			return { ...element, ...position }
		})
	}

	const handleOnContentChange = <K extends keyof ElementContent>(
		key: K,
		value: ElementContent[K]
	) => {
		if (!selectedId) return
		updateElement(selectedId, element => {
			const content = { ...element.content, [key]: value }

			if (key === 'columns' || key === 'rows') {
				content.cells = resizeGridCells(
					content.cells ?? [],
					content.columns ?? 1,
					content.rows ?? 1
				)
			}

			return { ...element, content }
		})
	}

	const handleOnImageUpload = (file: File, onLoad: (dataUrl: string) => void) => {
		if (!file.type.startsWith('image/')) {
			dispatch(addSystemNotification({ type: 'error', title: 'Choose an image file' }))
			return
		}

		const reader = new FileReader()
		reader.onload = () => onLoad(String(reader.result))
		reader.readAsDataURL(file)
	}

	const handleOnLayerMove = (move: LayerMove) => {
		if (selectedId) setElements(current => moveLayer(current, selectedId, move))
	}

	const handleOnDuplicate = () => {
		if (!selectedElement) return

		const copy: CanvasElement = {
			...structuredClone(selectedElement),
			id: `${selectedElement.type}-${Date.now()}`,
			...clampPosition(selectedElement, selectedElement.x + 20, selectedElement.y + 20),
		}
		setElements(current => [...current, copy])
		setSelectedId(copy.id)
	}

	const handleOnConfirmClear = () => {
		setElements([])
		setSelectedId(null)
		setIsClearOpen(false)
	}

	const handleOnExport = async (format: ExportFormat) => {
		const canvas = canvasRef.current
		if (!canvas || elements.length === 0) return

		setSelectedId(null)
		setIsExporting(true)

		try {
			// Let the selection outline unmount before capturing.
			await new Promise(resolve => requestAnimationFrame(() => resolve(null)))

			const bounds = getElementsBounds(elements)
			const filter = (node: HTMLElement) => !node.dataset?.exportIgnore

			if (format === 'html') {
				const clone = canvas.cloneNode(true) as HTMLElement
				clone.querySelectorAll('[data-export-ignore]').forEach(node => node.remove())
				const html = buildExportHtml(clone.innerHTML, CANVAS_WIDTH, CANVAS_HEIGHT)
				const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
				downloadUrl(url, 'equinox-advert.html')
				URL.revokeObjectURL(url)
				return
			}

			const options = {
				width: bounds.width,
				height: bounds.height,
				pixelRatio: 2,
				skipFonts: true,
				filter,
				backgroundColor: format === 'png-transparent' ? undefined : '#ffffff',
				style: {
					transform: `translate(${-bounds.x}px, ${-bounds.y}px)`,
					transformOrigin: 'top left',
					background: format === 'png-transparent' ? 'transparent' : '#ffffff',
				},
			}

			const dataUrl =
				format === 'jpeg'
					? await toJpeg(canvas, { ...options, quality: 0.95 })
					: await toPng(canvas, options)

			downloadUrl(dataUrl, `equinox-advert.${format === 'jpeg' ? 'jpg' : 'png'}`)
		} catch {
			dispatch(
				addSystemNotification({
					type: 'error',
					title: 'Export failed',
					message: 'Embedded videos or remote images can block image export.',
				})
			)
		} finally {
			setIsExporting(false)
		}
	}

	return (
		<>
			<Content
				canvasRef={canvasRef}
				elements={elements}
				selectedElement={selectedElement}
				isSnapping={isSnapping}
				gridSize={gridSize}
				isExporting={isExporting}
				isClearOpen={isClearOpen}
				onAddElement={handleOnAddElement}
				onSelect={setSelectedId}
				onMove={handleOnMove}
				onResize={handleOnResize}
				onStyleChange={handleOnStyleChange}
				onPositionChange={handleOnPositionChange}
				onContentChange={handleOnContentChange}
				onImageUpload={handleOnImageUpload}
				onLayerMove={handleOnLayerMove}
				onDuplicate={handleOnDuplicate}
				onDelete={() => selectedId && handleOnDeleteElement(selectedId)}
				onSnappingChange={setIsSnapping}
				onGridSizeChange={setGridSize}
				onExport={handleOnExport}
				onClearClick={() => setIsClearOpen(true)}
				onClearOpenChange={setIsClearOpen}
				onConfirmClear={handleOnConfirmClear}
			/>
		</>
	)
}

export default ContentContainer
