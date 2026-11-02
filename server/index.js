// config.js loads .env, so it must be imported before draco-auth reads DRACO_HOST.
import { config } from './config.js'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import draco from 'draco-auth'
import { createApiRouter } from './routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '../dist')

const app = express()

// Draco builds its login/logout redirect URLs from the request protocol and host.
app.set('trust proxy', true)
app.disable('x-powered-by')
app.use(express.json())

// Adds req.draco.user and serves /draco-login and /draco-logout.
app.use(draco.default({ permissions: config.permissions }))

app.use('/api', createApiRouter())

app.get('/logout', (req, res) => res.redirect(req.logoutURL('/')))

app.use(draco.NeedsAuthentication, express.static(DIST_DIR, { index: false }))

app.get('*', draco.NeedsAuthentication, (req, res) => {
	res.sendFile(path.join(DIST_DIR, 'index.html'))
})

app.listen(config.port, () => {
	console.log(`Equinox dashboard running on http://localhost:${config.port}`)
})
