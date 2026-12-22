import { THEME_ACTIONS, type ThemeAction } from '@/redux/actions/Theme.action'
import type { ThemeState } from '@/redux/types/Theme.type'

// Persisted (PERSISTED_SLICES in Root.reducer.ts).
const initialState: ThemeState = { mode: 'light' }

export const themeReducer = (state = initialState, action: ThemeAction): ThemeState => {
	switch (action.type) {
		case THEME_ACTIONS.SET_THEME:
			return { mode: action.payload.mode }

		default:
			return state
	}
}
