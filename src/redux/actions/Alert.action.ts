export const ALERT_ACTIONS = {
	ACKNOWLEDGE_ALERT: '[ALERT] - ACKNOWLEDGE_ALERT',
	UNACKNOWLEDGE_ALERT: '[ALERT] - UNACKNOWLEDGE_ALERT',
} as const

export const acknowledgeAlert = (id: string) => ({
	type: ALERT_ACTIONS.ACKNOWLEDGE_ALERT,
	payload: { id },
})

export const unacknowledgeAlert = (id: string) => ({
	type: ALERT_ACTIONS.UNACKNOWLEDGE_ALERT,
	payload: { id },
})

export type AlertAction =
	ReturnType<typeof acknowledgeAlert> | ReturnType<typeof unacknowledgeAlert>
