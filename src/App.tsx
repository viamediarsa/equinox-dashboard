import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { NavigateInjector } from './components/shared/navigate-injector/NavigateInjector.component'
import { ScrollToTop } from './components/shared/scroll-to-top/ScrollToTop.component'
import Notification from './components/shared/notification/Notification.component'
import { TooltipProvider } from './components/ui/tooltip'
import LayoutContainer from './containers/routes/layout/Layout.container'
import DashboardContainer from './containers/routes/layout/dashboard/Dashboard.container'
import PartnersContainer from './containers/routes/layout/partners/Partners.container'
import PartnerContainer from './containers/routes/layout/partner/Partner.container'
import CampaignsContainer from './containers/routes/layout/campaigns/Campaigns.container'
import TemplatesContainer from './containers/routes/layout/templates/Templates.container'
import ContentContainer from './containers/routes/layout/content/Content.container'
import CustomersContainer from './containers/routes/layout/customers/Customers.container'
import AlertsContainer from './containers/routes/layout/alerts/Alerts.container'
import SettingsContainer from './containers/routes/layout/settings/Settings.container'

function App() {
	return (
		<>
			<TooltipProvider delayDuration={200}>
				<BrowserRouter>
					<NavigateInjector />

					<Routes>
						<Route element={<LayoutContainer />}>
							<Route path={'/'} element={<DashboardContainer />} />
							<Route path={'/partners'} element={<PartnersContainer />} />
							<Route path={'/partners/:partnerRef'} element={<PartnerContainer />} />
							<Route path={'/campaigns'} element={<CampaignsContainer />} />
							<Route path={'/templates'} element={<TemplatesContainer />} />
							<Route path={'/content'} element={<ContentContainer />} />
							<Route path={'/msisdn'} element={<CustomersContainer />} />
							<Route path={'/alerts'} element={<AlertsContainer />} />
							<Route path={'/settings'} element={<SettingsContainer />} />
						</Route>

						<Route path="*" element={<Navigate to={'/'} replace />} />
					</Routes>
					<ScrollToTop />
				</BrowserRouter>
			</TooltipProvider>

			<Notification />
		</>
	)
}

export default App
