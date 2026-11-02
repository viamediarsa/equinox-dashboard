import type { ChangeLogEntry } from './types/Partner.type'
import { readStoredJson, writeStoredJson } from './Storage.helper'

const CHANGE_LOG_KEY = 'equinox_change_log'
const CHANGE_LOG_LIMIT = 200

export const getStoredChangeLog = (): ChangeLogEntry[] =>
	readStoredJson<ChangeLogEntry[]>(CHANGE_LOG_KEY, [])

export const setStoredChangeLog = (entries: ChangeLogEntry[]) =>
	writeStoredJson(CHANGE_LOG_KEY, entries.slice(0, CHANGE_LOG_LIMIT))
