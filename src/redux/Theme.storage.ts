import type { ThemeMode } from './types/Theme.type'
import { readStoredJson, writeStoredJson } from './Storage.helper'

const THEME_KEY = 'equinox_theme'

export const getStoredTheme = (): ThemeMode => readStoredJson<ThemeMode>(THEME_KEY, 'light')

export const setStoredTheme = (mode: ThemeMode) => writeStoredJson(THEME_KEY, mode)
