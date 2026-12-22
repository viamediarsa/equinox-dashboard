import axios from 'axios'
import { apiClient, getAuthToken, handleUnauthorized } from './Api.config'
import { ENV } from '@/config/Env'

// An endpoint is a path plus whether it needs the signed-in user.
// Define them in src/api/endpoints/*.endpoints.ts
export type Endpoint = {
	path: string
	auth?: boolean
}

export type ApiParams = Record<string, string | number | boolean | undefined>

// Every failed request is turned into this, so sagas only deal with one error shape.
export class ApiError extends Error {
	status: number | null

	constructor(message: string, status: number | null) {
		super(message)
		this.name = 'ApiError'
		this.status = status
	}
}

const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
	400: 'Something was wrong with that request.',
	401: 'Please sign in again.',
	403: "You don't have access to that.",
	404: 'We could not find what you were looking for.',
	422: 'Some of the details are not valid.',
	500: 'Something went wrong on our side. Please try again.',
	502: 'The Equinox API is unavailable. Please try again.',
}

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.'

// Equinox puts its status and message in a `response` object, e.g.
// { response: { status: 422, message: "'name' is required" } }
type EquinoxBody = {
	message?: unknown
	response?: { status?: number; message?: unknown; errorMessage?: unknown; error?: boolean }
}

const readMessage = (body: EquinoxBody | undefined): string | null => {
	const message = body?.response?.errorMessage || body?.response?.message || body?.message
	return typeof message === 'string' && message.length > 0 ? message : null
}

// Some Equinox calls answer 200 but report a failure in the body.
const getBodyError = (body: unknown): ApiError | null => {
	const response = (body as EquinoxBody | undefined)?.response
	const status = response?.status
	const isFailure = response?.error === true || (status !== undefined && status >= 400)

	return isFailure
		? new ApiError(readMessage(body as EquinoxBody) ?? FALLBACK_MESSAGE, status ?? null)
		: null
}

const toApiError = (error: unknown): ApiError => {
	if (error instanceof ApiError) return error

	if (!axios.isAxiosError(error)) return new ApiError(FALLBACK_MESSAGE, null)

	if (!error.response) {
		return new ApiError('Could not reach the server. Check your connection.', null)
	}

	const status = error.response.status
	const message =
		readMessage(error.response.data as EquinoxBody) ??
		DEFAULT_ERROR_MESSAGES[status] ??
		FALLBACK_MESSAGE

	return new ApiError(message, status)
}

// Adds "Authorization: Bearer <token>" for auth: true endpoints when the app has a token.
const getHeaders = (endpoint: Endpoint): Record<string, string> => {
	const token = getAuthToken()
	return endpoint.auth && token ? { Authorization: `Bearer ${token}` } : {}
}

const send = async <TResponse>(
	method: 'get' | 'post' | 'put' | 'patch' | 'delete',
	endpoint: Endpoint,
	body?: unknown,
	params?: ApiParams
): Promise<TResponse> => {
	if (!ENV.API_URL) throw new ApiError('VITE_API_URL is not set in .env', null)

	try {
		const response = await apiClient.request<TResponse>({
			method,
			url: endpoint.path,
			data: body,
			params,
			headers: getHeaders(endpoint),
		})

		const bodyError = getBodyError(response.data)
		if (bodyError) throw bodyError

		return response.data
	} catch (error) {
		const apiError = toApiError(error)

		// A signed-in call that comes back 401 means the session is gone.
		if (endpoint.auth && apiError.status === 401) handleUnauthorized()

		throw apiError
	}
}

export const apiGet = <TResponse>(endpoint: Endpoint, params?: ApiParams) =>
	send<TResponse>('get', endpoint, undefined, params)

export const apiPost = <TResponse>(endpoint: Endpoint, body?: unknown) =>
	send<TResponse>('post', endpoint, body)

export const apiPut = <TResponse>(endpoint: Endpoint, body?: unknown) =>
	send<TResponse>('put', endpoint, body)

export const apiPatch = <TResponse>(endpoint: Endpoint, body?: unknown) =>
	send<TResponse>('patch', endpoint, body)

export const apiDelete = <TResponse>(endpoint: Endpoint) => send<TResponse>('delete', endpoint)

// Turns anything a saga catches into a message for the user.
export const errorMessage = (error: unknown, fallback = FALLBACK_MESSAGE) =>
	error instanceof ApiError ? error.message : fallback
