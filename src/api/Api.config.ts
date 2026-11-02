import axios, { isAxiosError } from 'axios'
import { getStoredSettings } from '@/redux/Settings.storage'
import { sampleAdapter } from './Sample.adapter'
import { DRACO_LOGIN_URL } from './Endpoints'

let apiBaseUrl = getStoredSettings().api_base_url.trim()

export const apiClient = axios.create({
	headers: {
		'Content-Type': 'application/json',
		Accept: 'application/json',
	},
})

export const setApiBaseUrl = (url: string) => {
	apiBaseUrl = url.trim()
}

export const isSampleMode = () => apiBaseUrl.length === 0

apiClient.interceptors.request.use(config => {
	if (isSampleMode()) {
		config.adapter = sampleAdapter
		return config
	}

	config.baseURL = apiBaseUrl
	return config
})

// A 401 means the Draco session is missing or expired: sign in again and come back here.
apiClient.interceptors.response.use(undefined, error => {
	if (!isSampleMode() && isAxiosError(error) && error.response?.status === 401) {
		window.location.assign(DRACO_LOGIN_URL(window.location.href))
	}

	return Promise.reject(error)
})
