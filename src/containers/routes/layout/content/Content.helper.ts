import {
	BarChart3,
	CalendarClock,
	CreditCard,
	Grid2x2,
	Image,
	LayoutList,
	Megaphone,
	MessageSquareQuote,
	MousePointerClick,
	RectangleHorizontal,
	ShoppingBag,
	Type,
	UserCheck,
	Video,
} from 'lucide-react'

export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 600
export const MIN_ELEMENT_SIZE = 24

export type ElementType =
	| 'text'
	| 'image'
	| 'video'
	| 'button'
	| 'grid'
	| 'sale-banner'
	| 'product-card'
	| 'testimonial'
	| 'cta-button'
	| 'countdown'
	| 'stats'
	| 'feature-list'
	| 'social-proof'
	| 'pricing-card'

export type GridCellKind = 'empty' | 'text' | 'image' | 'video'
export type ChartType = 'bar' | 'line' | 'area' | 'pie' | 'radar'
export type CountdownFormat = 'HH:mm:ss' | 'DD:HH:mm' | 'verbose'
export type ImageFit = 'cover' | 'contain' | 'fill'

export interface GridCell {
	kind: GridCellKind
	value: string
}

export interface ElementContent {
	text?: string
	src?: string
	columns?: number
	rows?: number
	cells?: GridCell[]
	title?: string
	price?: string
	description?: string
	quote?: string
	author?: string
	role?: string
	endDate?: string
	timeFormat?: CountdownFormat
	chartType?: ChartType
	data?: { label: string; value: number }[]
	features?: string[]
	name?: string
	platform?: string
	verified?: boolean
	tier?: string
	period?: string
	ctaText?: string
}

export interface ElementStyle {
	width: number
	height: number
	backgroundColor: string
	color: string
	fontFamily: string
	fontSize: number
	fontWeight: number
	letterSpacing: number
	lineHeight: number
	textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
	textAlign: 'left' | 'center' | 'right'
	borderWidth: number
	borderStyle: 'none' | 'solid' | 'dashed' | 'dotted'
	borderColor: string
	borderRadius: number
	padding: number
	opacity: number
	shadowBlur: number
	shadowColor: string
	objectFit: ImageFit
}

export interface CanvasElement {
	id: string
	type: ElementType
	x: number
	y: number
	style: ElementStyle
	content: ElementContent
}

export type LayerMove = 'front' | 'back' | 'forward' | 'backward'
export type ExportFormat = 'png-transparent' | 'png' | 'jpeg' | 'html'

export const ELEMENT_LIBRARY: {
	category: 'basic' | 'premade'
	type: ElementType
	label: string
	icon: typeof Type
}[] = [
	{ category: 'basic', type: 'text', label: 'Text', icon: Type },
	{ category: 'basic', type: 'image', label: 'Image', icon: Image },
	{ category: 'basic', type: 'video', label: 'Video', icon: Video },
	{ category: 'basic', type: 'button', label: 'Button', icon: RectangleHorizontal },
	{ category: 'basic', type: 'grid', label: 'Grid', icon: Grid2x2 },
	{ category: 'premade', type: 'sale-banner', label: 'Sale banner', icon: Megaphone },
	{ category: 'premade', type: 'product-card', label: 'Product card', icon: ShoppingBag },
	{ category: 'premade', type: 'testimonial', label: 'Testimonial', icon: MessageSquareQuote },
	{ category: 'premade', type: 'cta-button', label: 'CTA button', icon: MousePointerClick },
	{ category: 'premade', type: 'countdown', label: 'Countdown timer', icon: CalendarClock },
	{ category: 'premade', type: 'stats', label: 'Statistics block', icon: BarChart3 },
	{ category: 'premade', type: 'feature-list', label: 'Feature list', icon: LayoutList },
	{ category: 'premade', type: 'social-proof', label: 'Social proof', icon: UserCheck },
	{ category: 'premade', type: 'pricing-card', label: 'Pricing card', icon: CreditCard },
]

export const FONT_FAMILIES = [
	'Arial',
	'Helvetica',
	'Georgia',
	'Times New Roman',
	'Verdana',
	'Trebuchet MS',
	'Courier New',
	'Manrope',
]

export const FONT_WEIGHTS = [300, 400, 500, 600, 700, 800]

const BASE_STYLE: ElementStyle = {
	width: 100,
	height: 100,
	backgroundColor: 'transparent',
	color: '#111111',
	fontFamily: 'Arial',
	fontSize: 16,
	fontWeight: 400,
	letterSpacing: 0,
	lineHeight: 1.4,
	textTransform: 'none',
	textAlign: 'center',
	borderWidth: 0,
	borderStyle: 'none',
	borderColor: '#000000',
	borderRadius: 0,
	padding: 0,
	opacity: 1,
	shadowBlur: 0,
	shadowColor: 'rgba(0,0,0,0.2)',
	objectFit: 'cover',
}

const PRESETS: Record<ElementType, { style: Partial<ElementStyle>; content: ElementContent }> = {
	text: { style: { width: 220, height: 48 }, content: { text: 'New text' } },
	image: { style: { width: 220, height: 160, backgroundColor: '#f1f5f9' }, content: { src: '' } },
	video: { style: { width: 320, height: 180, backgroundColor: '#0f172a' }, content: { src: '' } },
	button: {
		style: {
			width: 140,
			height: 44,
			backgroundColor: '#2c7c78',
			color: '#ffffff',
			fontWeight: 600,
			borderRadius: 8,
		},
		content: { text: 'Click me' },
	},
	grid: {
		style: {
			width: 320,
			height: 240,
			backgroundColor: '#ffffff',
			borderWidth: 1,
			borderStyle: 'solid',
			borderColor: '#e2e8f0',
		},
		content: {
			columns: 2,
			rows: 2,
			cells: Array.from({ length: 4 }, () => ({ kind: 'empty' as const, value: '' })),
		},
	},
	'sale-banner': {
		style: {
			width: 600,
			height: 120,
			backgroundColor: '#ff4444',
			color: '#ffffff',
			fontSize: 32,
			fontWeight: 700,
			letterSpacing: 2,
			textTransform: 'uppercase',
			shadowBlur: 8,
		},
		content: { text: 'Special offer!' },
	},
	'product-card': {
		style: {
			width: 250,
			height: 350,
			backgroundColor: '#ffffff',
			shadowBlur: 12,
			borderRadius: 8,
			textAlign: 'left',
		},
		content: {
			src: '',
			title: 'Product name',
			price: 'R99.99',
			description: 'Product description goes here',
		},
	},
	testimonial: {
		style: {
			width: 300,
			height: 200,
			backgroundColor: '#f8f9fa',
			padding: 20,
			textAlign: 'left',
			shadowBlur: 6,
			borderRadius: 8,
		},
		content: {
			quote: 'This is an amazing product!',
			author: 'Jane Doe',
			role: 'Happy customer',
		},
	},
	'cta-button': {
		style: {
			width: 200,
			height: 60,
			backgroundColor: '#4caf50',
			color: '#ffffff',
			fontSize: 18,
			fontWeight: 600,
			borderRadius: 30,
			shadowBlur: 12,
			shadowColor: 'rgba(76,175,80,0.35)',
		},
		content: { text: 'Shop now' },
	},
	countdown: {
		style: {
			width: 300,
			height: 120,
			backgroundColor: '#1a237e',
			color: '#ffffff',
			borderRadius: 8,
		},
		content: {
			title: 'Limited time offer',
			endDate: new Date(Date.now() + 86_400_000).toISOString(),
			timeFormat: 'HH:mm:ss',
		},
	},
	stats: {
		style: {
			width: 280,
			height: 220,
			backgroundColor: '#ffffff',
			shadowBlur: 16,
			borderRadius: 12,
			padding: 12,
		},
		content: {
			title: 'Monthly redemptions',
			chartType: 'bar',
			data: [
				{ label: 'Jan', value: 65 },
				{ label: 'Feb', value: 59 },
				{ label: 'Mar', value: 80 },
				{ label: 'Apr', value: 81 },
				{ label: 'May', value: 56 },
			],
		},
	},
	'feature-list': {
		style: {
			width: 300,
			height: 220,
			backgroundColor: '#ffffff',
			padding: 20,
			textAlign: 'left',
			shadowBlur: 8,
			borderRadius: 8,
		},
		content: {
			title: 'Key features',
			features: ['Easy to use', 'Premium support', 'Regular updates', 'Cloud storage'],
		},
	},
	'social-proof': {
		style: {
			width: 350,
			height: 110,
			backgroundColor: '#f5f5f5',
			padding: 16,
			textAlign: 'left',
			borderRadius: 8,
		},
		content: {
			src: '',
			name: 'John Smith',
			platform: 'Twitter',
			verified: true,
			text: 'Amazing product! Highly recommended!',
		},
	},
	'pricing-card': {
		style: {
			width: 280,
			height: 400,
			backgroundColor: '#ffffff',
			padding: 24,
			shadowBlur: 24,
			borderRadius: 12,
		},
		content: {
			tier: 'Pro',
			price: 'R49',
			period: '/month',
			features: [
				'All basic features',
				'Priority support',
				'Custom branding',
				'Advanced analytics',
			],
			ctaText: 'Get started',
		},
	},
}

export const createElement = (type: ElementType, index: number): CanvasElement => {
	const preset = PRESETS[type]
	const style = { ...BASE_STYLE, ...preset.style }

	return {
		id: `${type}-${Date.now()}`,
		type,
		// Cascade new elements so they don't stack exactly on top of each other.
		x: Math.min(40 + (index % 8) * 24, CANVAS_WIDTH - style.width),
		y: Math.min(40 + (index % 8) * 24, CANVAS_HEIGHT - style.height),
		style,
		content: structuredClone(preset.content),
	}
}

export const resizeGridCells = (cells: GridCell[], columns: number, rows: number): GridCell[] =>
	Array.from(
		{ length: columns * rows },
		(_, index) => cells[index] ?? { kind: 'empty', value: '' }
	)

export const moveLayer = (
	elements: CanvasElement[],
	id: string,
	move: LayerMove
): CanvasElement[] => {
	const index = elements.findIndex(element => element.id === id)
	if (index === -1) return elements

	const next = [...elements]
	const [element] = next.splice(index, 1)

	const target =
		move === 'front'
			? next.length
			: move === 'back'
				? 0
				: move === 'forward'
					? Math.min(index + 1, next.length)
					: Math.max(index - 1, 0)

	next.splice(target, 0, element)
	return next
}

export const snap = (value: number, gridSize: number, isEnabled: boolean) =>
	isEnabled ? Math.round(value / gridSize) * gridSize : Math.round(value)

export const clampPosition = (element: CanvasElement, x: number, y: number) => ({
	x: Math.max(0, Math.min(x, CANVAS_WIDTH - element.style.width)),
	y: Math.max(0, Math.min(y, CANVAS_HEIGHT - element.style.height)),
})

export const getEmbedUrl = (url: string): string | null => {
	const youtube = url.match(
		/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/
	)
	if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`

	const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
	if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`

	return null
}

export const getElementsBounds = (elements: CanvasElement[]) => {
	if (elements.length === 0) return { x: 0, y: 0, width: CANVAS_WIDTH, height: CANVAS_HEIGHT }

	const minX = Math.min(...elements.map(element => element.x))
	const minY = Math.min(...elements.map(element => element.y))
	const maxX = Math.max(...elements.map(element => element.x + element.style.width))
	const maxY = Math.max(...elements.map(element => element.y + element.style.height))

	return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

export const buildExportHtml = (
	canvasHtml: string,
	width: number,
	height: number
) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Equinox advert</title>
<style>
body { margin: 0; display: flex; justify-content: center; padding: 24px; background: #f3f4f6; font-family: Arial, sans-serif; }
.advert { position: relative; width: ${width}px; height: ${height}px; background: #ffffff; overflow: hidden; }
</style>
</head>
<body>
<div class="advert">${canvasHtml}</div>
</body>
</html>`
