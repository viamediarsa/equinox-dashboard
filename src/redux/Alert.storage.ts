import { readStoredJson, writeStoredJson } from './Storage.helper'

const ACKNOWLEDGED_KEY = 'equinox_acknowledged_alerts'

export const getStoredAcknowledged = (): string[] => readStoredJson<string[]>(ACKNOWLEDGED_KEY, [])

export const setStoredAcknowledged = (ids: string[]) => writeStoredJson(ACKNOWLEDGED_KEY, ids)
