import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

type PageHeaderProps = {
	title: string
	subtitle?: ReactNode
	backTo?: { href: string; label: string }
	actions?: ReactNode
}

function PageHeader({ title, subtitle, backTo, actions }: PageHeaderProps) {
	useEffect(() => {
		document.title = `${title} — Equinox`
	}, [title])

	return (
		<header className="mb-5">
			{backTo && (
				<Link
					to={backTo.href}
					className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
				>
					<ArrowLeft className="size-4" aria-hidden />
					{backTo.label}
				</Link>
			)}

			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0">
					<h1 className="text-2xl font-bold tracking-tight">{title}</h1>
					{subtitle && (
						<div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>
					)}
				</div>
				{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
			</div>
		</header>
	)
}

export default PageHeader
