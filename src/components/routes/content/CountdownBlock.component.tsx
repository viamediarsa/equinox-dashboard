import type { CountdownFormat } from '@/redux/types/Content.type'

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

type CountdownBlockProps = {
	title: string
	endDate: string
	format: CountdownFormat
	now: number
}

// The time is passed in by CountdownBlock.container.tsx, which ticks every second.
function CountdownBlock({ title, endDate, format, now }: CountdownBlockProps) {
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

export default CountdownBlock
