import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import Layout from '@/components/layout/Layout.component'
import AppLoader from '@/components/shared/AppLoader.component'
import { LOGOUT_URL } from '@/api/endpoints/Auth.endpoints'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useIssues } from '@/hooks/useIssues'
import { fetchPartnersRequest } from '@/redux/actions/Partner.action'
import { setTheme } from '@/redux/actions/Theme.action'
import { getAdminLabel, navItems } from './Layout.helper'

// Sidebar + page content for every signed-in page. ProtectedRoute has already confirmed the
// Draco session, so this loads the partners every page reads.
function LayoutContainer() {
	const dispatch = useAppDispatch()
	const { pathname } = useLocation()

	const themeMode = useAppSelector(state => state.theme.mode)
	const user = useAppSelector(state => state.auth.user)
	const {
		partners,
		isLoading: isLoadingPartners,
		error: partnersError,
	} = useAppSelector(state => state.partners)
	const { openIssues } = useIssues()

	const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

	useEffect(() => {
		dispatch(fetchPartnersRequest())
	}, [dispatch])

	useEffect(() => {
		document.documentElement.classList.toggle('dark', themeMode === 'dark')
	}, [themeMode])

	useEffect(() => {
		setIsMobileNavOpen(false)
	}, [pathname])

	const handleOnThemeToggle = () => {
		dispatch(setTheme(themeMode === 'dark' ? 'light' : 'dark'))
	}

	const handleOnPartnersRetryClick = () => {
		dispatch(fetchPartnersRequest())
	}

	// Every page reads partners, so nothing renders until the first load has finished.
	if (partners === null) {
		return (
			<AppLoader
				message="Loading partners…"
				error={isLoadingPartners ? null : partnersError}
				onRetryClick={handleOnPartnersRetryClick}
			/>
		)
	}

	return (
		<Layout
			navItems={navItems}
			pathname={pathname}
			alertCount={openIssues.length}
			themeMode={themeMode}
			adminLabel={getAdminLabel(user)}
			logoutUrl={LOGOUT_URL}
			isMobileNavOpen={isMobileNavOpen}
			onThemeToggle={handleOnThemeToggle}
			onMobileNavOpenChange={setIsMobileNavOpen}
		/>
	)
}

export default LayoutContainer
