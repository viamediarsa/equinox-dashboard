export const readStoredJson = <T>(key: string, fallback: T): T => {
	try {
		const value = window.localStorage.getItem(key)
		return value ? (JSON.parse(value) as T) : fallback
	} catch {
		return fallback
	}
}

export const writeStoredJson = (key: string, value: unknown) => {
	try {
		window.localStorage.setItem(key, JSON.stringify(value))
	} catch {
		// Storage can be unavailable (private mode, quota); the in-memory state still works.
	}
}
