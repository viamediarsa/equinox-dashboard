/// <reference types="vite/client" />

// Declare every VITE_ env variable here so TypeScript knows about it.
interface ImportMetaEnv {
	readonly VITE_API_URL?: string
	readonly VITE_HTTP?: string
	readonly VITE_GTM_ID?: string
	readonly VITE_FILTER_PARTNER?: string
	readonly VITE_TENANT?: string
}
