import { ENV } from '@/config/Env'

// Google Tag Manager. Set VITE_GTM_ID to turn it on. With no ID, every
// function here does nothing, so you can leave the tracking calls in place.

declare global {
	interface Window {
		dataLayer: Record<string, unknown>[]
	}
}

const isEnabled = () => /^GTM-[A-Z0-9]+$/.test(ENV.GTM_ID)

// Loads the GTM script. Called once in main.tsx.
export const initAnalytics = () => {
	if (!isEnabled()) return

	window.dataLayer = window.dataLayer || []
	window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })

	const script = document.createElement('script')
	script.async = true
	script.src = `https://www.googletagmanager.com/gtm.js?id=${ENV.GTM_ID}`
	document.head.appendChild(script)
}

// Send any event: trackEvent('button_click', { button_name: 'buy_now' })
export const trackEvent = (event: string, data: Record<string, unknown> = {}) => {
	if (!isEnabled()) return
	window.dataLayer.push({ event, ...data })
}

export const trackPageView = (path: string) => {
	trackEvent('page_view', { page_path: path })
}
