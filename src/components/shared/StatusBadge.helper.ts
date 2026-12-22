import { AlertTriangle, CheckCircle2, CircleAlert, CircleDashed, MinusCircle } from 'lucide-react'
import type { IssueSeverity } from '@/redux/types/Alert.type'
import type { PartnerStatus } from '@/utils/Health'

export type BadgeStatus = PartnerStatus | IssueSeverity

export const STATUS_BADGES: Record<
	BadgeStatus,
	{ label: string; icon: typeof CircleAlert; className: string }
> = {
	critical: {
		label: 'Critical',
		icon: CircleAlert,
		className: 'border-critical/30 bg-critical-soft text-critical',
	},
	warning: {
		label: 'Warning',
		icon: AlertTriangle,
		className: 'border-warning/40 bg-warning-soft text-warning',
	},
	healthy: {
		label: 'Healthy',
		icon: CheckCircle2,
		className: 'border-healthy/30 bg-healthy-soft text-healthy',
	},
	inactive: {
		label: 'Inactive',
		icon: MinusCircle,
		className: 'border-inactive/30 bg-inactive-soft text-inactive',
	},
	unconfigured: {
		label: 'Not configured',
		icon: CircleDashed,
		className: 'border-border bg-card text-muted-foreground',
	},
}
