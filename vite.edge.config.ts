import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { crx } from '@crxjs/vite-plugin'
import { resolve } from 'node:path'
import manifest from './manifest.config'
import { edgeLocales } from './edge/locales'

// The Edge Add-ons package, dist-edge/: `npm run build:edge`. The Chrome build (vite.config.ts) with
// store texts that name Edge (edge/locales.ts).
const outDir = 'dist-edge'

export default defineConfig({
  plugins: [react(), tailwindcss(), crx({ manifest }), edgeLocales(resolve(__dirname, outDir))],
  build: { outDir, rollupOptions: { input: { newtab: 'newtab.html', race: 'race.html' } } },
})
