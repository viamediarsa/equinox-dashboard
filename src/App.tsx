import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { TooltipProvider } from './components/ui/tooltip'
import NavigateInjector from './containers/shared/NavigateInjector.container'
import PageViewTracker from './containers/shared/PageViewTracker.container'
import ScrollToTop from './containers/shared/ScrollToTop.container'
import Notification from './containers/shared/Notification.container'
import ProtectedRoute from './containers/routes/ProtectedRoute.container'
import LayoutContainer from './containers/layout/Layout.container'
import DashboardContainer from './containers/routes/dashboard/Dashboard.container'
import PartnersContainer from './containers/routes/partners/Partners.container'
import PartnerContainer from './containers/routes/partner/Partner.container'
import CampaignsContainer from './containers/routes/campaigns/Campaigns.container'
import TemplatesContainer from './containers/routes/templates/Templates.container'
import ContentContainer from './containers/routes/content/Content.container'
import CustomersContainer from './containers/routes/customers/Customers.container'
import AlertsContainer from './containers/routes/alerts/Alerts.container'
import SettingsContainer from './containers/routes/settings/Settings.container'

function App() {
	return (
		<>
			<TooltipProvider delayDuration={200}>
				<BrowserRouter>
					<NavigateInjector />
					<PageViewTracker />
					<ScrollToTop />

					<Routes>
						{/* Every page needs a Draco session. Login itself is a server page. */}
						<Route element={<ProtectedRoute />}>
							<Route element={<LayoutContainer />}>
								<Route path="/" element={<DashboardContainer />} />
								<Route path="/partners" element={<PartnersContainer />} />
								<Route
									path="/partners/:partnerRef"
									element={<PartnerContainer />}
								/>
								<Route path="/campaigns" element={<CampaignsContainer />} />
								<Route path="/templates" element={<TemplatesContainer />} />
								<Route path="/content" element={<ContentContainer />} />
								<Route path="/msisdn" element={<CustomersContainer />} />
								<Route path="/alerts" element={<AlertsContainer />} />
								<Route path="/settings" element={<SettingsContainer />} />
							</Route>
						</Route>

						{/* Anything else */}
						<Route path="*" element={<Navigate to="/" replace />} />
					</Routes>
				</BrowserRouter>
			</TooltipProvider>

			<Notification />
		</>
	)
}

export default App
