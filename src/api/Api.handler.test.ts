import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient, setOnUnauthorized } from './Api.config'
import { apiGet, apiPost, ApiError } from './Api.handler'

// Control the env in tests, so your local .env doesn't change results.
vi.mock('@/config/Env', () => ({
	ENV: { API_URL: '/api', GTM_ID: '', FILTER_PARTNER: '', TENANT: '' },
}))

const axiosError = (status: number, data: unknown) =>
	Object.assign(new Error('Request failed'), {
		isAxiosError: true,
		response: { status, data },
	})

describe('Api.handler', () => {
	const onUnauthorized = vi.fn()

	beforeEach(() => {
		vi.restoreAllMocks()
		onUnauthorized.mockReset()
		setOnUnauthorized(onUnauthorized)
	})

	it('returns the response data', async () => {
		vi.spyOn(apiClient, 'request').mockResolvedValue({ data: { partners: [] } })

		await expect(apiGet({ path: '/partner-bundles', auth: true })).resolves.toEqual({
			partners: [],
		})
	})

	it("turns Equinox's { response: { message } } into an ApiError", async () => {
		vi.spyOn(apiClient, 'request').mockRejectedValue(
			axiosError(422, { response: { status: 422, message: "'name' is required" } })
		)

		await expect(apiPost({ path: '/partners/p/campaigns', auth: true }, {})).rejects.toEqual(
			new ApiError("'name' is required", 422)
		)
	})

	it('treats a 200 with an error in the body as a failure', async () => {
		vi.spyOn(apiClient, 'request').mockResolvedValue({
			data: { response: { status: 400, error: true, errorMessage: 'No stock' } },
		})

		await expect(apiPost({ path: '/partners/p/allocations', auth: true }, {})).rejects.toEqual(
			new ApiError('No stock', 400)
		)
	})

	it('calls onUnauthorized when a signed-in call returns 401', async () => {
		vi.spyOn(apiClient, 'request').mockRejectedValue(axiosError(401, {}))

		await expect(apiGet({ path: '/auth/me', auth: true })).rejects.toBeInstanceOf(ApiError)
		expect(onUnauthorized).toHaveBeenCalledOnce()
	})

	it('does not call onUnauthorized for public endpoints', async () => {
		vi.spyOn(apiClient, 'request').mockRejectedValue(axiosError(401, {}))

		await expect(apiGet({ path: '/public' })).rejects.toBeInstanceOf(ApiError)
		expect(onUnauthorized).not.toHaveBeenCalled()
	})
})
