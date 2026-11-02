import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import Layout from '@/components/routes/layout/Layout.component'
import AppLoader from '@/components/shared/app-loader/AppLoader.component'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { useIssues } from '@/hooks/useIssues'
import { isSampleMode } from '@/api/Api.config'
import { LOGOUT_URL } from '@/api/Endpoints'
import { fetchSessionRequest } from '@/redux/actions/Auth.action'
import { fetchPartnersRequest } from '@/redux/actions/Partner.action'
import { setTheme } from '@/redux/actions/Theme.action'
import { getAdminLabel, navItems } from './Layout.helper'

function LayoutContainer() {
	const dispatch = useAppDispatch()
	const { pathname } = useLocation()

	const themeMode = useAppSelector(state => state.system.theme.mode)
	const { user, error: sessionError } = useAppSelector(state => state.auth)
	const {
		partners,
		isLoading: isLoadingPartners,
		error: partnersError,
	} = useAppSelector(state => state.partners)
	const { openIssues } = useIssues()

	const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

	// Live data needs a Draco session; sample data has no server and so no sign-in.
	const isSignedIn = isSampleMode() || user !== null

	useEffect(() => {
		dispatch(fetchSessionRequest())
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	useEffect(() => {
		if (isSignedIn) dispatch(fetchPartnersRequest())
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSignedIn])

	useEffect(() => {
		document.documentElement.classList.toggle('dark', themeMode === 'dark')
	}, [themeMode])

	useEffect(() => {
		setIsMobileNavOpen(false)
	}, [pathname])

	const handleOnThemeToggle = () => {
		dispatch(setTheme(themeMode === 'dark' ? 'light' : 'dark'))
	}

	const handleOnSessionRetryClick = () => {
		dispatch(fetchSessionRequest())
	}

	const handleOnPartnersRetryClick = () => {
		dispatch(fetchPartnersRequest())
	}

	if (!isSignedIn) {
		return (
			<AppLoader
				message="Signing you in…"
				error={sessionError}
				onRetryClick={handleOnSessionRetryClick}
			/>
		)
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
		<>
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
		</>
	)
}

export default LayoutContainer
