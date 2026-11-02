import type { ThemeMode, ThemeState } from '../types/Theme.type'
import { THEME_ACTIONS } from '../actions/Theme.action'
import { getStoredTheme } from '../Theme.storage'

const initialState: ThemeState = { mode: getStoredTheme() }

type Action = { type: string; payload?: unknown }

export const themeReducer = (state = initialState, action: Action): ThemeState => {
	switch (action.type) {
		case THEME_ACTIONS.SET_THEME:
			return { mode: (action.payload as { mode: ThemeMode }).mode }

		default:
			return state
	}
}
