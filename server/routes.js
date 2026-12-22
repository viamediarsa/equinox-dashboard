import express from 'express'
import { config } from './config.js'
import { forward, privateApi } from './equinox.js'
import { fetchPartnerBundle, fetchPartnerBundles, fetchRewardsMetrics } from './bundles.js'

const enc = encodeURIComponent

const isAllowedPartner = ref => !config.filterPartner || ref === config.filterPartner

// API calls answer 401 instead of redirecting, so the SPA can send the user to Draco login.
const requireUser = (req, res, next) => {
	if (!req.draco.user) return res.status(401).json({ response: { status: 401, error: true } })
	next()
}

// Tenant deployments may only touch their own partner.
const requirePartner = (req, res, next) => {
	if (!isAllowedPartner(req.params.partner)) {
		return res
			.status(403)
			.json({ response: { status: 403, error: true, message: 'Forbidden' } })
	}
	next()
}

// The upstream metrics query fails while a partner has no rewards summary yet; show no activity.
const emptyMetrics = (status, data) => {
	const message = String(data?.response?.message ?? data?.message ?? '').toLowerCase()
	const isMissingSummary = status === 500 && message.includes('rewards_summary')

	return status === 404 || status === 204 || isMissingSummary ? { metrics: [] } : null
}

// Relays an upstream failure the same way `forward` does.
const sendError = (res, error, label) => {
	const status = error.response?.status ?? 502
	console.error(`[equinox] ${label} failed (${status})`, error.response?.data ?? error.message)
	res.status(status).json(
		error.response?.data ?? {
			response: { status, error: true, message: 'Equinox API is unavailable.' },
		}
	)
}

// Equinox reads `partner` from the body before the URL, so a body could name another partner.
// Every forwarded body gets the partner from the URL, which requirePartner has checked.
const bodyFor = req => ({ ...req.body, partner: req.params.partner })

const unavailable = res =>
	res
		.status(502)
		.json({ response: { status: 502, error: true, message: 'Equinox API is unavailable.' } })

export const createApiRouter = () => {
	const router = express.Router()
	const partner = express.Router({ mergeParams: true })

	router.use(requireUser)

	router.get('/auth/me', (req, res) => {
		const { name, surname, email, image_path, permissions } = req.draco.user
		res.json({
			user: { name, surname, email, image_path: image_path ?? null, permissions },
			tenant_partner: config.filterPartner || null,
		})
	})

	// Every partner with its vouchers and failed provisions, in one response.
	router.get('/partner-bundles', async (req, res) => {
		try {
			const { data } = await privateApi.get('/partners')
			const refs = (data.partners ?? [])
				.map(item => item.partner?.ref)
				.filter(ref => ref && isAllowedPartner(ref))

			const partners = await fetchPartnerBundles(refs)
			if (!partners) return unavailable(res)

			res.json({ partners })
		} catch (error) {
			sendError(res, error, 'get /partner-bundles')
		}
	})

	// Reward metrics for `?partners=a,b`, keyed by partner ref.
	router.get('/metrics/rewards', async (req, res) => {
		const refs = String(req.query.partners ?? '')
			.split(',')
			.filter(ref => ref && isAllowedPartner(ref))

		const metrics = await fetchRewardsMetrics(refs, emptyMetrics)
		if (!metrics) return unavailable(res)

		res.json({ metrics })
	})

	router.use('/partners/:partner', requirePartner, partner)

	partner.get(
		'/',
		forward(privateApi, req => ({ method: 'get', url: `/partners/${enc(req.params.partner)}` }))
	)
	partner.put(
		'/',
		forward(privateApi, req => ({
			method: 'put',
			url: `/partners/${enc(req.params.partner)}`,
			data: bodyFor(req),
		}))
	)

	partner.get('/bundle', async (req, res) => {
		try {
			res.json(await fetchPartnerBundle(req.params.partner))
		} catch (error) {
			sendError(res, error, `get /partners/${req.params.partner}/bundle`)
		}
	})

	// Voucher (reward type) groups, types and allocations
	partner.get(
		'/type-groups/:typeGroup/new-type',
		forward(privateApi, req => ({
			method: 'get',
			url: `/rewards/partners/${enc(req.params.partner)}/type-groups/${enc(req.params.typeGroup)}/types/new`,
		}))
	)
	partner.post(
		'/types',
		forward(privateApi, req => ({
			method: 'post',
			url: `/rewards/partners/${enc(req.params.partner)}/types`,
			data: bodyFor(req),
		}))
	)
	partner.post(
		'/allocations',
		forward(privateApi, req => ({
			method: 'post',
			url: `/rewards/partners/${enc(req.params.partner)}/allocations`,
			data: bodyFor(req),
		}))
	)

	// Templates
	partner.post(
		'/templates',
		forward(privateApi, req => ({
			method: 'post',
			url: `/partners/${enc(req.params.partner)}/templates`,
			data: bodyFor(req),
		}))
	)
	partner.put(
		'/templates/:template',
		forward(privateApi, req => ({
			method: 'put',
			url: `/partners/${enc(req.params.partner)}/templates/${enc(req.params.template)}`,
			data: bodyFor(req),
		}))
	)
	partner.delete(
		'/templates/:template',
		forward(privateApi, req => ({
			method: 'delete',
			url: `/partners/${enc(req.params.partner)}/templates/${enc(req.params.template)}`,
		}))
	)

	// Campaigns
	partner.get(
		'/campaigns',
		forward(privateApi, req => ({
			method: 'get',
			url: `/partners/${enc(req.params.partner)}/campaigns`,
		}))
	)
	partner.post(
		'/campaigns',
		forward(privateApi, req => ({
			method: 'post',
			url: `/partners/${enc(req.params.partner)}/campaigns`,
			data: bodyFor(req),
		}))
	)
	// One campaign with its properties (grand prize, terms), for the edit dialog.
	partner.get(
		'/campaigns/:campaign',
		forward(privateApi, req => ({
			method: 'get',
			url: `/partners/${enc(req.params.partner)}/campaigns/${enc(req.params.campaign)}`,
		}))
	)
	partner.put(
		'/campaigns/:campaign',
		forward(privateApi, req => ({
			method: 'put',
			url: `/partners/${enc(req.params.partner)}/campaigns/${enc(req.params.campaign)}`,
			data: bodyFor(req),
		}))
	)
	partner.delete(
		'/campaigns/:campaign',
		forward(privateApi, req => ({
			method: 'delete',
			url: `/partners/${enc(req.params.partner)}/campaigns/${enc(req.params.campaign)}`,
		}))
	)

	// Reports and customers
	partner.get(
		'/reports/allocation-stock',
		forward(privateApi, req => ({
			method: 'get',
			url: `/reports/partners/${enc(req.params.partner)}/allocationStock`,
			params: { onlyActiveAllocations: req.query.onlyActiveAllocations !== 'false' },
		}))
	)
	partner.get(
		'/users/:msisdn/rewards',
		forward(privateApi, req => ({
			method: 'get',
			url: `/users/${enc(req.params.msisdn)}/partners/${enc(req.params.partner)}/rewards`,
		}))
	)

	router.use((req, res) => {
		res.status(404).json({ response: { status: 404, error: true, message: 'Not found' } })
	})

	return router
}
