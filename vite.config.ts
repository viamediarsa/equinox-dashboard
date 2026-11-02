import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// In development `npm run dev:server` handles the API and Draco login; the Host header is kept
// so Draco redirects back to the Vite dev server.
const SERVER_URL = `http://localhost:${process.env.PORT ?? 8000}`
const SERVER_PATHS = ['/api', '/draco-login', '/draco-logout', '/logout']

export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		// The string shorthand would set changeOrigin and make Draco redirect to the server's port.
		proxy: Object.fromEntries(
			SERVER_PATHS.map(route => [route, { target: SERVER_URL, changeOrigin: false }])
		),
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
})
