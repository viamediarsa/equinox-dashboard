import type { CanvasElement } from '../types/Content.type'

export const CONTENT_ACTIONS = {
	SET_ELEMENTS: '[CONTENT] - SET_ELEMENTS',
} as const

export const setCanvasElements = (elements: CanvasElement[]) => ({
	type: CONTENT_ACTIONS.SET_ELEMENTS,
	payload: { elements },
})

export type ContentAction = ReturnType<typeof setCanvasElements>
