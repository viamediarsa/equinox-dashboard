/// <reference types="vitest/config" />
import path from 'path'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// In development `npm run dev:server` handles the API and Draco login. The Host header is kept
// (changeOrigin: false) so Draco redirects back to the Vite dev server, not the server's port.
const SERVER_URL = `http://localhost:${process.env.PORT ?? 8000}`
const SERVER_PATHS = ['/api', '/draco-login', '/draco-logout', '/logout']

export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		proxy: Object.fromEntries(
			SERVER_PATHS.map(route => [route, { target: SERVER_URL, changeOrigin: false }])
		),
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
	test: {
		environment: 'jsdom',
		setupFiles: ['./src/setupTests.ts'],
	},
})
