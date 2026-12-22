import { useEffect } from 'react'
import { toast, Toaster } from 'sonner'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { removeSystemNotification } from '@/redux/actions/Notification.action'

// Shows every notification in the store as a toast.
function Notification() {
	const dispatch = useAppDispatch()
	const { notifications } = useAppSelector(state => state.notification)

	useEffect(() => {
		notifications.forEach(notification => {
			const options = {
				id: notification.id,
				description: notification.message,
				duration: notification.duration ?? 5000,
				onDismiss: () => dispatch(removeSystemNotification(notification.id)),
				onAutoClose: () => dispatch(removeSystemNotification(notification.id)),
			}

			switch (notification.type) {
				case 'success':
					toast.success(notification.title, options)
					break
				case 'error':
					toast.error(notification.title, options)
					break
				case 'warning':
					toast.warning(notification.title, options)
					break
				case 'info':
					toast.info(notification.title, options)
					break
			}
		})
	}, [dispatch, notifications])

	return <Toaster position="bottom-right" richColors expand />
}

export default Notification
