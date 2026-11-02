import { Outlet } from 'react-router'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import type { NavItem } from '@/containers/routes/layout/Layout.helper'
import type { ThemeMode } from '@/redux/types/Theme.type'
import Sidebar from './sidebar/Sidebar.component'
import Logo from './sidebar/Logo.component'

type LayoutProps = {
	navItems: NavItem[]
	pathname: string
	alertCount: number
	themeMode: ThemeMode
	adminLabel: string
	logoutUrl: string
	isMobileNavOpen: boolean
	onThemeToggle: () => void
	onMobileNavOpenChange: (open: boolean) => void
}

function Layout({
	navItems,
	pathname,
	alertCount,
	themeMode,
	adminLabel,
	logoutUrl,
	isMobileNavOpen,
	onThemeToggle,
	onMobileNavOpenChange,
}: LayoutProps) {
	const sidebar = (
		<Sidebar
			navItems={navItems}
			pathname={pathname}
			alertCount={alertCount}
			themeMode={themeMode}
			adminLabel={adminLabel}
			logoutUrl={logoutUrl}
			onThemeToggle={onThemeToggle}
		/>
	)

	return (
		<div className="min-h-dvh bg-background font-sans text-foreground">
			<aside className="fixed inset-y-0 left-0 hidden w-56 lg:block">{sidebar}</aside>

			<div className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
				<Logo />
				<Button
					variant="ghost"
					size="icon"
					aria-label="Open navigation"
					className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
					onClick={() => onMobileNavOpenChange(true)}
				>
					<Menu aria-hidden />
				</Button>
			</div>

			<Sheet open={isMobileNavOpen} onOpenChange={onMobileNavOpenChange}>
				<SheetContent side="left" className="w-64 border-none p-0" showCloseButton={false}>
					<SheetTitle className="sr-only">Navigation</SheetTitle>
					{sidebar}
				</SheetContent>
			</Sheet>

			<main className="px-4 py-5 sm:px-6 lg:ml-56 lg:px-8 lg:py-6">
				<div className="mx-auto max-w-7xl">
					<Outlet />
				</div>
			</main>
		</div>
	)
}

export default Layout
