import { NOTIFICATION_ACTIONS, type NotificationAction } from '@/redux/actions/Notification.action'
import type { NotificationState } from '@/redux/types/Notification.type'

const initialState: NotificationState = { notifications: [] }

export const notificationReducer = (
	state = initialState,
	action: NotificationAction
): NotificationState => {
	switch (action.type) {
		case NOTIFICATION_ACTIONS.ADD_SYSTEM_NOTIFICATION:
			return { notifications: [...state.notifications, action.payload] }

		case NOTIFICATION_ACTIONS.REMOVE_SYSTEM_NOTIFICATION:
			return {
				notifications: state.notifications.filter(
					notification => notification.id !== action.payload.id
				),
			}

		default:
			return state
	}
}
