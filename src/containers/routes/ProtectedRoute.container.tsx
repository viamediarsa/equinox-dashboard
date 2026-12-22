import { useEffect } from 'react'
import { Outlet } from 'react-router'
import AppLoader from '@/components/shared/AppLoader.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { fetchSessionRequest } from '@/redux/actions/Auth.action'

// Only signed-in users get through. The Draco session lives in a server cookie, so this asks the
// server who is signed in. Without a session the API answers 401 and main.tsx sends the user to
// Draco login.
function ProtectedRoute() {
	const dispatch = useAppDispatch()
	const { user, error } = useAppSelector(state => state.auth)

	useEffect(() => {
		dispatch(fetchSessionRequest())
	}, [dispatch])

	const handleOnRetryClick = () => {
		dispatch(fetchSessionRequest())
	}

	if (!user) {
		return (
			<AppLoader message="Signing you in…" error={error} onRetryClick={handleOnRetryClick} />
		)
	}

	return <Outlet />
}

export default ProtectedRoute
