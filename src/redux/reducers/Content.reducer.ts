import { CONTENT_ACTIONS, type ContentAction } from '../actions/Content.action'
import type { ContentState } from '../types/Content.type'

// Persisted (PERSISTED_SLICES in Root.reducer.ts), so the canvas survives a refresh.
const initialState: ContentState = { elements: [] }

export const contentReducer = (state = initialState, action: ContentAction): ContentState => {
	switch (action.type) {
		case CONTENT_ACTIONS.SET_ELEMENTS:
			return { elements: action.payload.elements }

		default:
			return state
	}
}
