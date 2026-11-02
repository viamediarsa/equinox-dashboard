import { isAxiosError } from 'axios'
import { EquinoxMapper } from '../Equinox.mapper'
import type { EquinoxMutationResponse } from '../Equinox.type'

const DEFAULT_MESSAGE = 'Please try again.'

export type ServiceFailure = { success: false; message?: string }

// The server relays the upstream `{ response: { status, message } }` body on failures.
export const toFailure = (error: unknown): ServiceFailure => {
	if (!isAxiosError(error)) return { success: false, message: DEFAULT_MESSAGE }

	const data = error.response?.data as EquinoxMutationResponse | undefined

	return { success: false, message: EquinoxMapper.toErrorMessage(data) ?? DEFAULT_MESSAGE }
}

export const unsupported = (action: string): ServiceFailure => ({
	success: false,
	message: `${action} is not available on the Equinox API yet.`,
})

// Runs `task` over `items` with at most `limit` requests in flight, keeping input order.
export const mapWithConcurrency = async <TItem, TResult>(
	items: TItem[],
	limit: number,
	task: (item: TItem) => Promise<TResult>
): Promise<PromiseSettledResult<TResult>[]> => {
	const results: PromiseSettledResult<TResult>[] = new Array(items.length)
	let next = 0

	const worker = async () => {
		while (next < items.length) {
			const index = next++
			try {
				results[index] = { status: 'fulfilled', value: await task(items[index]) }
			} catch (reason) {
				results[index] = { status: 'rejected', reason }
			}
		}
	}

	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
	return results
}
