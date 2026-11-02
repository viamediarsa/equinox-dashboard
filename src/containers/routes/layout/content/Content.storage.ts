import { readStoredJson, writeStoredJson } from '@/redux/Storage.helper'
import type { CanvasElement } from './Content.helper'

const CANVAS_KEY = 'equinox_content_canvas'

export const getStoredCanvas = (): CanvasElement[] =>
	readStoredJson<CanvasElement[]>(CANVAS_KEY, [])

export const setStoredCanvas = (elements: CanvasElement[]) => writeStoredJson(CANVAS_KEY, elements)
