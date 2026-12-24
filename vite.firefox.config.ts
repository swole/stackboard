import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { crx } from '@crxjs/vite-plugin'
import { resolve } from 'node:path'
import manifest from './manifest.firefox'
import { firefoxLocales } from './firefox/locales'

// The Firefox add-on, dist-firefox/, from the same source as the Chrome extension (vite.config.ts):
// `npm run build:firefox`. Its manifest is manifest.firefox.ts, and firefox/locales.ts fits the store
// name and summary to AMO. A config of its own, so the Chrome build never needs these files.
const outDir = 'dist-firefox'

export default defineConfig({
  plugins: [react(), tailwindcss(), crx({ manifest, browser: 'firefox' }), firefoxLocales(resolve(__dirname, outDir))],
  build: { outDir, rollupOptions: { input: { newtab: 'newtab.html', race: 'race.html' } } },
})
