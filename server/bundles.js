import { privateApi } from './equinox.js'

const enc = encodeURIComponent
const CONCURRENCY = 8

const get = async url => (await privateApi.get(url)).data

// Runs `task` over `items` with at most `limit` calls in flight, keeping input order.
const mapWithConcurrency = async (items, limit, task) => {
	const results = new Array(items.length)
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

// Everything the dashboard shows for one partner, gathered here so the browser makes one
// request instead of one per voucher. Failed provisions and voucher details are optional.
export const fetchPartnerBundle = async ref => {
	const [partner, provisionErrors] = await Promise.all([
		get(`/partners/${enc(ref)}`),
		get(`/rewards/partners/${enc(ref)}/autoProvisionErrors`).catch(() => ({})),
	])

	const typeRefs = (partner.rewards?.categories ?? [])
		.flatMap(category => category.typeGroups ?? [])
		.flatMap(typeGroup => typeGroup.types ?? [])
		.map(type => type.ref)

	const details = await mapWithConcurrency(typeRefs, CONCURRENCY, typeRef =>
		get(`/rewards/partners/${enc(ref)}/types/${enc(typeRef)}`)
	)

	return {
		partner,
		provisionErrors: provisionErrors.rewards ?? [],
		typeDetails: Object.fromEntries(
			typeRefs.flatMap((typeRef, index) =>
				details[index].status === 'fulfilled' ? [[typeRef, details[index].value]] : []
			)
		),
	}
}

// Skips partners that fail to load; null when every one failed.
export const fetchPartnerBundles = async refs => {
	const results = await mapWithConcurrency(refs, CONCURRENCY, fetchPartnerBundle)
	const partners = results.flatMap(result =>
		result.status === 'fulfilled' ? [result.value] : []
	)

	return refs.length > 0 && partners.length === 0 ? null : partners
}

// Reward metrics per partner ref. A partner without a rewards summary yet has no metrics;
// null when every request failed.
export const fetchRewardsMetrics = async (refs, emptyMetrics) => {
	const results = await mapWithConcurrency(refs, CONCURRENCY, async ref => {
		try {
			return (await get(`/metrics/partners/${enc(ref)}/rewards`)).metrics ?? []
		} catch (error) {
			const fallback = emptyMetrics(error.response?.status ?? 502, error.response?.data)
			if (fallback) return fallback.metrics
			throw error
		}
	})

	if (refs.length > 0 && results.every(result => result.status === 'rejected')) return null

	return Object.fromEntries(
		refs.map((ref, index) => [
			ref,
			results[index].status === 'fulfilled' ? results[index].value : [],
		])
	)
}
