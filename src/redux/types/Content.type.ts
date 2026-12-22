// The content page's design canvas. Saved by redux-persist (the content slice).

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

export type ContentState = {
	elements: CanvasElement[]
}
