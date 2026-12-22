import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TENANT } from '@/utils/Tenant'

type AppLoaderProps = {
	message: string
	error: string | null
	onRetryClick: () => void
}

// Shown instead of the app until the session is confirmed and the first data has loaded. Uses the
// sidebar colours so it matches the splash in index.html and the sidebar that follows.
function AppLoader({ message, error, onRetryClick }: AppLoaderProps) {
	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-sidebar px-4 text-center text-sidebar-foreground">
			<div className="flex flex-col items-center gap-1.5">
				<img src={TENANT.logo} alt={TENANT.name} className="h-9 w-auto object-contain" />
				<span className="text-xs font-semibold tracking-[0.3em] text-sidebar-foreground/70 uppercase">
					Equinox
				</span>
			</div>

			{error ? (
				<div className="flex flex-col items-center gap-3">
					<p className="text-sm text-sidebar-foreground/80">{error}</p>
					<Button onClick={onRetryClick}>Try again</Button>
				</div>
			) : (
				<p
					className="flex items-center gap-2 text-sm text-sidebar-foreground/70"
					role="status"
				>
					<Loader2 className="size-4 animate-spin" aria-hidden />
					{message}
				</p>
			)}
		</div>
	)
}

export default AppLoader
