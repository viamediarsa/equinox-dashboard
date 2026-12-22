import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { setNavigate } from '@/utils/Navigator'

// Gives sagas access to React Router's navigate(). Renders nothing.
function NavigateInjector() {
	const navigate = useNavigate()

	useEffect(() => {
		setNavigate(navigate)
	}, [navigate])

	return null
}

export default NavigateInjector
