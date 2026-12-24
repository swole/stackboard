import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

// Edge build only (`npm run build:edge`, dist-edge/): the package Edge Add-ons gets is the Chrome one
// with its store texts naming Edge, and in English a name and summary of its own (EDGE_TEXTS).
// Microsoft's certification turns away a name or description that says "Chrome" (learn.microsoft.com, "Port a Chrome extension to Microsoft Edge"). The browser's name is the
// same word in every language, so a swap is enough. Everything else is the same file for file: the pages
// name the browser they run in (src/lib/platform.ts).

/** Chrome and Edge both cap a manifest description at 132 characters. */
export const EDGE_DESCRIPTION_MAX = 132

type Messages = Record<string, { message: string; description?: string }>

/**
 * Edge Add-ons search looks at an add-on's name and hardly anywhere else (read 23 Dec 2026: all 52 results for
 * "speed dial" had one of the words in the name), so the English name says what people type there.
 */
export const EDGE_TEXTS: Record<string, Record<string, string>> = {
  en: {
    extName: 'Stackboard: Speed Dial New Tab, Bookmark & Favorites Manager',
    extDescription: 'Your favorites as a start page on every new tab: speed dial with folders, spaces and search. Save all tabs in one click. No account.',
  },
}
/** The longest name a manifest may carry. */
export const EDGE_NAME_MAX = 75

/** The Edge version of one locale's messages. Throws if a store text still names Chrome or runs long. */
export function edgeMessages(locale: string, messages: Messages): Messages {
  const out: Messages = JSON.parse(JSON.stringify(messages))
  for (const key of ['extName', 'extDescription']) {
    if (out[key]) out[key].message = EDGE_TEXTS[locale]?.[key] ?? out[key].message.replace(/(Google )?Chrome/g, 'Edge')
  }
  const texts = Object.values(out).map((m) => m.message)
  if (texts.some((t) => /Chrome/.test(t))) throw new Error(`${locale}: still names Chrome`)
  if ([...(out.extDescription?.message ?? '')].length > EDGE_DESCRIPTION_MAX) throw new Error(`${locale}: summary over ${EDGE_DESCRIPTION_MAX} characters`)
  if ([...(out.extName?.message ?? '')].length > EDGE_NAME_MAX) throw new Error(`${locale}: name over ${EDGE_NAME_MAX} characters`)
  return out
}

/** Rewrites dist-edge/_locales/<locale>/messages.json once the build has written them. */
export function edgeLocales(outDir: string): Plugin {
  return {
    name: 'stackboard:edge-locales',
    apply: 'build',
    enforce: 'post',
    closeBundle() {
      const root = join(outDir, '_locales')
      for (const locale of readdirSync(root)) {
        const file = join(root, locale, 'messages.json')
        if (!existsSync(file)) continue
        const messages = JSON.parse(readFileSync(file, 'utf8')) as Messages
        writeFileSync(file, JSON.stringify(edgeMessages(locale, messages), null, 2) + '\n')
      }
    },
  }
}
