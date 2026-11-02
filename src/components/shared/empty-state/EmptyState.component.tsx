import type { ReactNode } from 'react'

type EmptyStateProps = {
	children: ReactNode
}

function EmptyState({ children }: EmptyStateProps) {
	return <p className="py-8 text-center text-sm text-muted-foreground">{children}</p>
}

export default EmptyState
