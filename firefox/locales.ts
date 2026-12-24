import { readdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

// Firefox build only: the store name and summary come from public/_locales, written for the Chrome
// Web Store. Two things don't carry over, so this rewrites the copies in dist-firefox/_locales after
// the build (public/_locales and the Chrome build stay as they are):
// 1. AMO's validator (addons-linter, as in web-ext 10.8.0) rejects a manifest name over 45 characters.
//    It doesn't measure __MSG_ values, but AMO's listing names come from them, so the six languages
//    that run longer get the shorter names below (Bugzilla 1939087 discusses raising the cap to 75).
// 2. Most summaries say the board is saved as "Chrome bookmarks"; in Firefox it's Firefox bookmarks.
//    The browser's name is the same word in every language, so a swap is enough, except French,
//    where Firefox calls bookmarks "marque-pages".

/** Store names over 45 characters, shortened for AMO. */
export const FIREFOX_NAMES: Record<string, string> = {
  en: 'Stackboard: Bookmark Manager & New Tab',
  es: 'Stackboard: marcadores en tu nueva pestaña',
  fr: 'Stackboard : marque-pages et nouvel onglet',
  it: 'Stackboard: segnalibri nella nuova scheda',
  pt_BR: 'Stackboard: favoritos na sua nova guia',
  vi: 'Stackboard: Quản lý dấu trang và thẻ mới',
}

/** Summaries rewritten by hand rather than by the swap. */
export const FIREFOX_DESCRIPTIONS: Record<string, string> = {
  fr: "Votre nouvel onglet en tableau de marque-pages : accès rapide, espaces et recherche, dans les marque-pages Firefox. Import d'Arc. Sans compte.",
}

export const AMO_NAME_MAX = 45
export const AMO_DESCRIPTION_MAX = 250

type Messages = Record<string, { message: string; description?: string }>

/** The Firefox version of one locale's messages. Throws if a name or summary breaks AMO's limits. */
export function firefoxMessages(locale: string, messages: Messages): Messages {
  const out: Messages = JSON.parse(JSON.stringify(messages))
  if (out.extName && FIREFOX_NAMES[locale]) out.extName.message = FIREFOX_NAMES[locale]
  if (out.extDescription) {
    out.extDescription.message = FIREFOX_DESCRIPTIONS[locale] ?? out.extDescription.message.replace(/Chrome/g, 'Firefox')
  }
  const name = out.extName?.message ?? ''
  const description = out.extDescription?.message ?? ''
  if ([...name].length > AMO_NAME_MAX) throw new Error(`${locale}: name over ${AMO_NAME_MAX} characters: ${name}`)
  if ([...description].length > AMO_DESCRIPTION_MAX) throw new Error(`${locale}: summary over ${AMO_DESCRIPTION_MAX} characters`)
  if (/Chrome/.test(name + description)) throw new Error(`${locale}: still names Chrome`)
  return out
}

/** Files public/ ships for Chrome that the Firefox manifest never names (storage.managed_schema). */
export const CHROME_ONLY_FILES = ['managed_schema.json']

/**
 * Rewrites dist-firefox/_locales/<locale>/messages.json once the build has written them, and drops the
 * Chrome-only files.
 */
export function firefoxLocales(outDir: string): Plugin {
  return {
    name: 'stackboard:firefox-locales',
    apply: 'build',
    enforce: 'post',
    closeBundle() {
      for (const f of CHROME_ONLY_FILES) rmSync(join(outDir, f), { force: true })
      const root = join(outDir, '_locales')
      if (!existsSync(root)) throw new Error(`No _locales in ${outDir}`)
      for (const locale of readdirSync(root).sort()) {
        const file = join(root, locale, 'messages.json')
        if (!existsSync(file)) continue
        const messages = JSON.parse(readFileSync(file, 'utf8')) as Messages
        writeFileSync(file, JSON.stringify(firefoxMessages(locale, messages), null, 2) + '\n')
      }
    },
  }
}
