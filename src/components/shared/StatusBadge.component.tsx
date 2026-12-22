import { cn } from '@/lib/utils'
import { STATUS_BADGES, type BadgeStatus } from './StatusBadge.helper'

type StatusBadgeProps = {
	status: BadgeStatus
	className?: string
}

function StatusBadge({ status, className }: StatusBadgeProps) {
	const { label, icon: Icon, className: toneClassName } = STATUS_BADGES[status]

	return (
		<span
			className={cn(
				'inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-medium whitespace-nowrap',
				toneClassName,
				className
			)}
		>
			<Icon className="size-3.5" aria-hidden />
			{label}
		</span>
	)
}

export default StatusBadge
