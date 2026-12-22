import http from 'http'
import https from 'https'
import axios from 'axios'
import { config } from './config.js'

const createClient = ({ baseURL, username, password }) =>
	axios.create({
		baseURL,
		auth: { username, password },
		// A stalled upstream call must fail rather than keep the page loading forever.
		timeout: 20_000,
		// Reuse connections: a fresh TLS handshake per call adds up over dozens of calls a load.
		httpAgent: new http.Agent({ keepAlive: true }),
		httpsAgent: new https.Agent({ keepAlive: true }),
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
	})

export const privateApi = createClient(config.privateApi)

// Forwards one request to an Equinox API and relays its status and body as-is, so the client
// sees the upstream `{ response: { status, message } }` on failures too.
export const forward =
	(client, buildRequest, options = {}) =>
	async (req, res) => {
		const request = buildRequest(req)

		try {
			const response = await client.request(request)
			res.status(response.status).json(options.transform?.(response.data) ?? response.data)
		} catch (error) {
			const status = error.response?.status ?? 502
			const data = error.response?.data

			const fallback = options.onError?.(status, data)
			if (fallback) return res.json(fallback)

			console.error(
				`[equinox] ${request.method ?? 'get'} ${request.url} failed (${status})`,
				data
			)
			res.status(status).json(
				data ?? {
					response: { status, error: true, message: 'Equinox API is unavailable.' },
				}
			)
		}
	}
