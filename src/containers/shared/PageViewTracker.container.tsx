import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { trackPageView } from '@/analytics/Analytics'

// Sends a page_view to GTM on every route change. Renders nothing.
function PageViewTracker() {
	const location = useLocation()

	useEffect(() => {
		trackPageView(location.pathname)
	}, [location.pathname])

	return null
}

export default PageViewTracker
