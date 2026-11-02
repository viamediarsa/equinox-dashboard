import express from 'express'
import { config } from './config.js'
import { forward, partnersApi, privateApi } from './equinox.js'

const SUPPORT_CHANNEL = 'SUPPORT PORTAL'

const enc = encodeURIComponent

// API calls answer 401 instead of redirecting, so the SPA can send the user to Draco login.
const requireUser = (req, res, next) => {
	if (!req.draco.user) return res.status(401).json({ response: { status: 401, error: true } })
	next()
}

// Tenant deployments may only touch their own partner.
const requirePartner = (req, res, next) => {
	if (config.filterPartner && req.params.partner !== config.filterPartner) {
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

	router.get(
		'/partners',
		forward(privateApi, () => ({ method: 'get', url: '/partners' }), {
			transform: data => ({
				...data,
				partners: (data.partners ?? []).filter(
					item => !config.filterPartner || item.partner?.ref === config.filterPartner
				),
			}),
		})
	)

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
			data: req.body,
		}))
	)

	// Voucher (reward type) groups, types and allocations
	partner.get(
		'/type-groups/:typeGroup/new-type',
		forward(privateApi, req => ({
			method: 'get',
			url: `/rewards/partners/${enc(req.params.partner)}/type-groups/${enc(req.params.typeGroup)}/types/new`,
		}))
	)
	partner.get(
		'/types/:type',
		forward(privateApi, req => ({
			method: 'get',
			url: `/rewards/partners/${enc(req.params.partner)}/types/${enc(req.params.type)}`,
		}))
	)
	partner.post(
		'/types',
		forward(privateApi, req => ({
			method: 'post',
			url: `/rewards/partners/${enc(req.params.partner)}/types`,
			data: req.body,
		}))
	)
	partner.post(
		'/allocations',
		forward(privateApi, req => ({
			method: 'post',
			url: `/rewards/partners/${enc(req.params.partner)}/allocations`,
			data: req.body,
		}))
	)

	// Templates
	partner.post(
		'/templates',
		forward(privateApi, req => ({
			method: 'post',
			url: `/partners/${enc(req.params.partner)}/templates`,
			data: req.body,
		}))
	)
	partner.put(
		'/templates/:template',
		forward(privateApi, req => ({
			method: 'put',
			url: `/partners/${enc(req.params.partner)}/templates/${enc(req.params.template)}`,
			data: req.body,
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
			data: req.body,
		}))
	)
	partner.put(
		'/campaigns/:campaign',
		forward(privateApi, req => ({
			method: 'put',
			url: `/partners/${enc(req.params.partner)}/campaigns/${enc(req.params.campaign)}`,
			data: req.body,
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
		'/metrics/rewards',
		forward(
			privateApi,
			req => ({ method: 'get', url: `/metrics/partners/${enc(req.params.partner)}/rewards` }),
			{ onError: emptyMetrics }
		)
	)
	partner.get(
		'/reports/allocation-stock',
		forward(privateApi, req => ({
			method: 'get',
			url: `/reports/partners/${enc(req.params.partner)}/allocationStock`,
			params: { onlyActiveAllocations: req.query.onlyActiveAllocations !== 'false' },
		}))
	)
	// Rewards whose automatic provisioning failed. Equinox leaves `rewards` out when none failed.
	partner.get(
		'/provision-errors',
		forward(privateApi, req => ({
			method: 'get',
			url: `/rewards/partners/${enc(req.params.partner)}/autoProvisionErrors`,
		}))
	)
	partner.get(
		'/users/:msisdn/rewards',
		forward(privateApi, req => ({
			method: 'get',
			url: `/users/${enc(req.params.msisdn)}/partners/${enc(req.params.partner)}/rewards`,
		}))
	)

	// The partner API identifies the partner from its credentials, so these act for the
	// partner configured on this server.
	router.post(
		'/users/:msisdn/rewards',
		forward(partnersApi, req => ({
			method: 'post',
			url: `/users/${enc(req.params.msisdn)}/rewards`,
			data: { type: req.body.type, channel: req.body.channel || SUPPORT_CHANNEL },
		}))
	)
	router.post(
		'/users/:msisdn/rewards/:ref/resend-claimed-sms',
		forward(partnersApi, req => ({
			method: 'post',
			url: `/users/${enc(req.params.msisdn)}/rewards/${enc(req.params.ref)}/resend-claimed-sms`,
			data: { channel: req.body.channel || SUPPORT_CHANNEL },
		}))
	)

	router.use((req, res) => {
		res.status(404).json({ response: { status: 404, error: true, message: 'Not found' } })
	})

	return router
}
