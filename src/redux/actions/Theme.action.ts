import type { ThemeMode } from '@/redux/types/Theme.type'

export const THEME_ACTIONS = {
	SET_THEME: '[THEME] - SET_THEME',
} as const

export const setTheme = (mode: ThemeMode) => ({
	type: THEME_ACTIONS.SET_THEME,
	payload: { mode },
})

export type ThemeAction = ReturnType<typeof setTheme>
