import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { store, persistor } from './redux/store'
import { setOnUnauthorized } from './api/Api.config'
import { DRACO_LOGIN_URL } from './api/endpoints/Auth.endpoints'
import { initAnalytics } from './analytics/Analytics'
import { applyTenantBranding } from './utils/Tenant'
import App from './App'
import './styles.css'

initAnalytics()
applyTenantBranding()

// Equinox signs in with a Draco session cookie, not a token, so there is no setTokenGetter here.
// If a signed-in API call returns 401 the session is gone: sign in again and come back here.
setOnUnauthorized(() => window.location.assign(DRACO_LOGIN_URL(window.location.href)))

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<Provider store={store}>
			{/* Waits until the saved settings, theme, alerts and canvas are loaded. */}
			<PersistGate loading={null} persistor={persistor}>
				<App />
			</PersistGate>
		</Provider>
	</StrictMode>
)
