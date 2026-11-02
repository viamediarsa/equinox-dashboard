import { useEffect, useState, type CSSProperties } from 'react'
import { BadgeCheck, Check, ImageIcon, PlayCircle, Quote } from 'lucide-react'
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	Cell,
	Line,
	LineChart,
	Pie,
	PieChart,
	PolarAngleAxis,
	PolarGrid,
	Radar,
	RadarChart,
	XAxis,
} from 'recharts'
import {
	getEmbedUrl,
	type CanvasElement,
	type CountdownFormat,
	type ElementStyle,
	type GridCell,
} from '@/containers/routes/layout/content/Content.helper'

const CHART_COLORS = ['#2c7c78', '#5aa469', '#e0a33a', '#6d75c9', '#e05a4f']

export const toElementCss = (style: ElementStyle): CSSProperties => ({
	width: style.width,
	height: style.height,
	backgroundColor: style.backgroundColor,
	color: style.color,
	fontFamily: style.fontFamily,
	fontSize: style.fontSize,
	fontWeight: style.fontWeight,
	letterSpacing: style.letterSpacing,
	lineHeight: style.lineHeight,
	textTransform: style.textTransform,
	textAlign: style.textAlign,
	borderWidth: style.borderWidth,
	borderStyle: style.borderStyle,
	borderColor: style.borderColor,
	borderRadius: style.borderRadius,
	padding: style.padding,
	opacity: style.opacity,
	boxShadow: style.shadowBlur > 0 ? `0 4px ${style.shadowBlur}px ${style.shadowColor}` : 'none',
	overflow: 'hidden',
	boxSizing: 'border-box',
})

const justify = (align: ElementStyle['textAlign']) =>
	align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center'

function ImagePlaceholder({ label }: { label: string }) {
	return (
		<div
			style={{
				display: 'flex',
				height: '100%',
				width: '100%',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 4,
				color: '#94a3b8',
				fontSize: 12,
				background: '#f1f5f9',
			}}
		>
			<ImageIcon size={22} aria-hidden />
			{label}
		</div>
	)
}

function VideoBlock({ src, label }: { src: string; label: string }) {
	const embedUrl = getEmbedUrl(src)

	if (!embedUrl) {
		return (
			<div
				style={{
					display: 'flex',
					height: '100%',
					width: '100%',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 4,
					color: '#cbd5e1',
					fontSize: 12,
				}}
			>
				<PlayCircle size={28} aria-hidden />
				{label}
			</div>
		)
	}

	return (
		<iframe
			src={embedUrl}
			title="Embedded video"
			style={{ width: '100%', height: '100%', border: 0 }}
			allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
			allowFullScreen
		/>
	)
}

const formatCountdown = (endDate: string, format: CountdownFormat, now: number) => {
	const total = Math.max(0, new Date(endDate).getTime() - now)
	const days = Math.floor(total / 86_400_000)
	const hours = Math.floor((total / 3_600_000) % 24)
	const minutes = Math.floor((total / 60_000) % 60)
	const seconds = Math.floor((total / 1000) % 60)
	const pad = (value: number) => String(value).padStart(2, '0')

	if (total === 0) return 'Offer ended'
	if (format === 'DD:HH:mm') return `${pad(days)}:${pad(hours)}:${pad(minutes)}`
	if (format === 'verbose') return `${days}d ${hours}h ${minutes}m ${seconds}s`
	return `${pad(days * 24 + hours)}:${pad(minutes)}:${pad(seconds)}`
}

function CountdownBlock({
	title,
	endDate,
	format,
}: {
	title: string
	endDate: string
	format: CountdownFormat
}) {
	const [now, setNow] = useState(() => Date.now())

	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 1000)
		return () => clearInterval(timer)
	}, [])

	return (
		<div
			style={{
				display: 'flex',
				height: '100%',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 6,
			}}
		>
			<span style={{ fontSize: '0.85em', opacity: 0.85 }}>{title}</span>
			<span style={{ fontSize: '1.9em', fontWeight: 700, fontFamily: 'monospace' }}>
				{formatCountdown(endDate, format, now)}
			</span>
		</div>
	)
}

function GridCellView({ cell }: { cell: GridCell }) {
	if (cell.kind === 'text') {
		return (
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					padding: 6,
				}}
			>
				{cell.value}
			</div>
		)
	}
	if (cell.kind === 'image') {
		return cell.value ? (
			<img
				src={cell.value}
				alt=""
				style={{ width: '100%', height: '100%', objectFit: 'cover' }}
			/>
		) : (
			<ImagePlaceholder label="Image" />
		)
	}
	if (cell.kind === 'video') return <VideoBlock src={cell.value} label="Video" />

	return <div style={{ border: '1px dashed #cbd5e1', margin: 4 }} />
}

type ElementRendererProps = {
	element: CanvasElement
}

function ElementRenderer({ element }: ElementRendererProps) {
	const { style, content } = element
	const centered: CSSProperties = {
		display: 'flex',
		height: '100%',
		alignItems: 'center',
		justifyContent: justify(style.textAlign),
	}
	const innerWidth = style.width - style.padding * 2
	const innerHeight = style.height - style.padding * 2

	switch (element.type) {
		case 'text':
		case 'button':
		case 'sale-banner':
		case 'cta-button':
			return <div style={centered}>{content.text}</div>

		case 'image':
			return content.src ? (
				<img
					src={content.src}
					alt=""
					style={{ width: '100%', height: '100%', objectFit: style.objectFit }}
				/>
			) : (
				<ImagePlaceholder label="Add an image in the panel" />
			)

		case 'video':
			return <VideoBlock src={content.src ?? ''} label="Paste a YouTube or Vimeo URL" />

		case 'grid':
			return (
				<div
					style={{
						display: 'grid',
						height: '100%',
						gridTemplateColumns: `repeat(${content.columns ?? 1}, 1fr)`,
						gridTemplateRows: `repeat(${content.rows ?? 1}, 1fr)`,
					}}
				>
					{(content.cells ?? []).map((cell, index) => (
						<GridCellView key={index} cell={cell} />
					))}
				</div>
			)

		case 'product-card':
			return (
				<div style={{ display: 'flex', height: '100%', flexDirection: 'column' }}>
					<div style={{ height: '55%' }}>
						{content.src ? (
							<img
								src={content.src}
								alt=""
								style={{ width: '100%', height: '100%', objectFit: 'cover' }}
							/>
						) : (
							<ImagePlaceholder label="Product image" />
						)}
					</div>
					<div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
						<strong style={{ fontSize: '1.1em' }}>{content.title}</strong>
						<span style={{ fontSize: '1.2em', fontWeight: 700, color: '#2c7c78' }}>
							{content.price}
						</span>
						<span style={{ fontSize: '0.85em', opacity: 0.75 }}>
							{content.description}
						</span>
					</div>
				</div>
			)

		case 'testimonial':
			return (
				<div
					style={{
						display: 'flex',
						height: '100%',
						flexDirection: 'column',
						justifyContent: 'space-between',
					}}
				>
					<div>
						<Quote size={20} style={{ opacity: 0.35 }} aria-hidden />
						<p style={{ margin: '6px 0 0', fontStyle: 'italic' }}>{content.quote}</p>
					</div>
					<div>
						<strong>{content.author}</strong>
						<div style={{ fontSize: '0.8em', opacity: 0.7 }}>{content.role}</div>
					</div>
				</div>
			)

		case 'countdown':
			return (
				<CountdownBlock
					title={content.title ?? ''}
					endDate={content.endDate ?? new Date().toISOString()}
					format={content.timeFormat ?? 'HH:mm:ss'}
				/>
			)

		case 'stats': {
			const data = content.data ?? []
			const chartHeight = Math.max(40, innerHeight - (content.title ? 26 : 0))
			const chartProps = { width: innerWidth, height: chartHeight, data }

			return (
				<div style={{ display: 'flex', height: '100%', flexDirection: 'column' }}>
					{content.title && (
						<strong style={{ fontSize: '0.9em', marginBottom: 6 }}>
							{content.title}
						</strong>
					)}
					{content.chartType === 'line' ? (
						<LineChart {...chartProps}>
							<XAxis dataKey="label" fontSize={10} tickLine={false} />
							<Line
								dataKey="value"
								stroke={CHART_COLORS[0]}
								strokeWidth={2}
								isAnimationActive={false}
							/>
						</LineChart>
					) : content.chartType === 'area' ? (
						<AreaChart {...chartProps}>
							<XAxis dataKey="label" fontSize={10} tickLine={false} />
							<Area
								dataKey="value"
								stroke={CHART_COLORS[0]}
								fill={CHART_COLORS[0]}
								fillOpacity={0.25}
								isAnimationActive={false}
							/>
						</AreaChart>
					) : content.chartType === 'pie' ? (
						<PieChart width={innerWidth} height={chartHeight}>
							<Pie
								data={data}
								dataKey="value"
								nameKey="label"
								outerRadius="80%"
								isAnimationActive={false}
							>
								{data.map((_, index) => (
									<Cell
										key={index}
										fill={CHART_COLORS[index % CHART_COLORS.length]}
									/>
								))}
							</Pie>
						</PieChart>
					) : content.chartType === 'radar' ? (
						<RadarChart {...chartProps} outerRadius="70%">
							<PolarGrid />
							<PolarAngleAxis dataKey="label" fontSize={10} />
							<Radar
								dataKey="value"
								stroke={CHART_COLORS[0]}
								fill={CHART_COLORS[0]}
								fillOpacity={0.3}
								isAnimationActive={false}
							/>
						</RadarChart>
					) : (
						<BarChart {...chartProps}>
							<XAxis dataKey="label" fontSize={10} tickLine={false} />
							<Bar
								dataKey="value"
								fill={CHART_COLORS[0]}
								radius={[3, 3, 0, 0]}
								isAnimationActive={false}
							/>
						</BarChart>
					)}
				</div>
			)
		}

		case 'feature-list':
			return (
				<div>
					<strong style={{ display: 'block', fontSize: '1.15em', marginBottom: 10 }}>
						{content.title}
					</strong>
					<ul
						style={{
							listStyle: 'none',
							margin: 0,
							padding: 0,
							display: 'grid',
							gap: 8,
						}}
					>
						{(content.features ?? []).map((feature, index) => (
							<li
								key={index}
								style={{ display: 'flex', alignItems: 'center', gap: 8 }}
							>
								<Check size={16} color="#2c7c78" aria-hidden />
								{feature}
							</li>
						))}
					</ul>
				</div>
			)

		case 'social-proof':
			return (
				<div style={{ display: 'flex', height: '100%', alignItems: 'center', gap: 14 }}>
					<div
						style={{
							width: 52,
							height: 52,
							flexShrink: 0,
							borderRadius: '50%',
							overflow: 'hidden',
							background: '#cbd5e1',
						}}
					>
						{content.src && (
							<img
								src={content.src}
								alt=""
								style={{ width: '100%', height: '100%', objectFit: 'cover' }}
							/>
						)}
					</div>
					<div style={{ minWidth: 0 }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
							<strong>{content.name}</strong>
							{content.verified && (
								<BadgeCheck size={15} color="#1d9bf0" aria-hidden />
							)}
							<span style={{ fontSize: '0.75em', opacity: 0.6 }}>
								· {content.platform}
							</span>
						</div>
						<p style={{ margin: '2px 0 0', fontSize: '0.9em' }}>{content.text}</p>
					</div>
				</div>
			)

		case 'pricing-card':
			return (
				<div style={{ display: 'flex', height: '100%', flexDirection: 'column', gap: 14 }}>
					<strong style={{ fontSize: '1.2em' }}>{content.tier}</strong>
					<div>
						<span style={{ fontSize: '2.2em', fontWeight: 800 }}>{content.price}</span>
						<span style={{ opacity: 0.6 }}>{content.period}</span>
					</div>
					<ul
						style={{
							listStyle: 'none',
							margin: 0,
							padding: 0,
							display: 'grid',
							gap: 8,
							flex: 1,
						}}
					>
						{(content.features ?? []).map((feature, index) => (
							<li
								key={index}
								style={{
									display: 'flex',
									alignItems: 'center',
									gap: 8,
									justifyContent: justify(style.textAlign),
								}}
							>
								<Check size={16} color="#2c7c78" aria-hidden />
								{feature}
							</li>
						))}
					</ul>
					<div
						style={{
							padding: '10px 0',
							borderRadius: 8,
							background: '#2c7c78',
							color: '#ffffff',
							fontWeight: 600,
							textAlign: 'center',
						}}
					>
						{content.ctaText}
					</div>
				</div>
			)

		default:
			return null
	}
}

export default ElementRenderer
