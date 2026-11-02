import type { ThemeMode } from '../types/Theme.type'

export const THEME_ACTIONS = {
	SET_THEME: '[THEME] - SET_THEME',
} as const

export const setTheme = (mode: ThemeMode) => ({
	type: THEME_ACTIONS.SET_THEME,
	payload: { mode },
})
