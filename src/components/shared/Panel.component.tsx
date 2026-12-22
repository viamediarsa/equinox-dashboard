import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type PanelProps = {
	title?: string
	description?: string
	action?: ReactNode
	// Shown under the header and kept in view while the body scrolls, e.g. a ListToolbar.
	toolbar?: ReactNode
	// Caps the body's height so long lists scroll inside the card instead of the page.
	isScrollable?: boolean
	className?: string
	children: ReactNode
}

function Panel({
	title,
	description,
	action,
	toolbar,
	isScrollable = false,
	className,
	children,
}: PanelProps) {
	return (
		<section className={cn('rounded-xl border bg-card p-4 text-card-foreground', className)}>
			{(title || action) && (
				<div className="mb-3 flex items-start justify-between gap-3">
					<div>
						{title && <h2 className="text-sm font-semibold">{title}</h2>}
						{description && (
							<p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
						)}
					</div>
					{action}
				</div>
			)}

			{toolbar && <div className="mb-3">{toolbar}</div>}

			{isScrollable ? (
				<div className="-mr-2 max-h-[28rem] overflow-y-auto pr-2">{children}</div>
			) : (
				children
			)}
		</section>
	)
}

export default Panel
