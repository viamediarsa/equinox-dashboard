import type { AxiosRequestConfig } from 'axios'
import { apiClient } from './Api.config'

export type ApiParams = Record<string, string | number | boolean | undefined>

type ApiRequestOptions = {
	params?: ApiParams
	headers?: Record<string, string>
	config?: AxiosRequestConfig
}

const buildConfig = (options?: ApiRequestOptions): AxiosRequestConfig => ({
	...options?.config,
	params: options?.params,
	headers: {
		...options?.config?.headers,
		...options?.headers,
	},
})

export const apiGet = async <TResponse>(
	url: string,
	options?: ApiRequestOptions
): Promise<TResponse> => {
	const response = await apiClient.get<TResponse>(url, buildConfig(options))
	return response.data
}

export const apiPost = async <TResponse, TBody = unknown>(
	url: string,
	body?: TBody,
	options?: ApiRequestOptions
): Promise<TResponse> => {
	const response = await apiClient.post<TResponse>(url, body, buildConfig(options))
	return response.data
}

export const apiPut = async <TResponse, TBody = unknown>(
	url: string,
	body?: TBody,
	options?: ApiRequestOptions
): Promise<TResponse> => {
	const response = await apiClient.put<TResponse>(url, body, buildConfig(options))
	return response.data
}

export const apiUpdate = async <TResponse, TBody = unknown>(
	url: string,
	body?: TBody,
	options?: ApiRequestOptions
): Promise<TResponse> => {
	const response = await apiClient.patch<TResponse>(url, body, buildConfig(options))
	return response.data
}

export const apiDelete = async <TResponse>(
	url: string,
	options?: ApiRequestOptions
): Promise<TResponse> => {
	const response = await apiClient.delete<TResponse>(url, buildConfig(options))
	return response.data
}
