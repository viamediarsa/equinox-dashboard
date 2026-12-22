import { Link } from 'react-router'
import { TENANT } from '@/utils/Tenant'

// Tenant logo with the product name underneath, so wide logos never crowd the name.
function Logo() {
	return (
		<Link
			to="/"
			className="flex w-fit flex-col items-start gap-1 text-sidebar-accent-foreground"
		>
			<img
				src={TENANT.logo}
				alt={TENANT.name}
				className="h-7 w-auto max-w-40 object-contain object-left"
			/>
			<span className="text-[0.65rem] font-semibold tracking-[0.3em] text-sidebar-foreground/70 uppercase">
				Equinox
			</span>
		</Link>
	)
}

export default Logo
