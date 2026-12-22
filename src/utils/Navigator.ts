import type { NavigateFunction } from 'react-router'

// Lets sagas change the page, e.g. navigate('/dashboard') after login.
// NavigateInjector.container.tsx hands us React Router's navigate function.
let _navigate: NavigateFunction | null = null

export const setNavigate = (fn: NavigateFunction) => {
	_navigate = fn
}

export const navigate = (path: string) => {
	_navigate?.(path)
}
