// Firefox build checks (Firefox port). Run from the repo root after `npm run build:firefox`:
//   npx esbuild tests/firefox.test.ts --bundle --platform=node --format=esm --outfile=<tmp>/firefox.mjs && node <tmp>/firefox.mjs
// firefox/package.sh runs it. Kept out of tests/unit.test.ts because it reads files from the repo
// (public/_locales, dist-firefox) and imports firefox/locales.ts, which the Chrome release kit doesn't copy.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { AMO_DESCRIPTION_MAX, AMO_NAME_MAX, FIREFOX_NAMES, firefoxMessages } from '../firefox/locales'

let fails = 0
function eq(label: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) fails++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}

// ---------- Store names and summaries (firefox/locales.ts) ----------
const locales = readdirSync('public/_locales').sort()
const bad = locales.flatMap((loc) => {
  try {
    const m = firefoxMessages(loc, JSON.parse(readFileSync(`public/_locales/${loc}/messages.json`, 'utf8')))
    return [...m.extName.message].length <= AMO_NAME_MAX && [...m.extDescription.message].length <= AMO_DESCRIPTION_MAX ? [] : [loc]
  } catch (err) {
    return [`${loc}: ${(err as Error).message}`]
  }
})
eq('locales: every name fits 45 characters and every summary 250, naming Firefox', [locales.length, bad], [21, []])
eq('locales: short names only where the store name runs long', Object.keys(FIREFOX_NAMES).sort(), ['en', 'es', 'fr', 'it', 'pt_BR', 'vi'])
const en = firefoxMessages('en', JSON.parse(readFileSync('public/_locales/en/messages.json', 'utf8')))
eq('locales: English', [en.extName.message, en.extDescription.message], [
  'Stackboard: Bookmark Manager & New Tab',
  'Visual bookmarks on your new tab: speed dial, spaces and search. Save all tabs in one click. Imports from Arc. No account.',
])
const words = [...Object.values(FIREFOX_NAMES), ...locales.map((l) => firefoxMessages(l, JSON.parse(readFileSync(`public/_locales/${l}/messages.json`, 'utf8'))).extDescription.message)]
eq('locales: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])

// ---------- The built add-on (dist-firefox) ----------
if (!existsSync('dist-firefox/manifest.json')) {
  console.log('FAIL  dist-firefox/manifest.json missing: run npm run build:firefox first')
  fails++
} else {
  const m = JSON.parse(readFileSync('dist-firefox/manifest.json', 'utf8'))
  const chrome = existsSync('dist/manifest.json') ? JSON.parse(readFileSync('dist/manifest.json', 'utf8')) : null
  const gecko = m.browser_specific_settings?.gecko
  eq('manifest: MV3, event page, no service worker', [m.manifest_version, Array.isArray(m.background?.scripts), m.background?.type, 'service_worker' in (m.background ?? {})], [3, true, 'module', false])
  eq('manifest: gecko id and minimum version', [gecko?.id, gecko?.strict_min_version], ['stackboard@getstackboard.com', '140.0'])
  eq('manifest: collects nothing by default; the optional data is listed', gecko?.data_collection_permissions, {
    required: ['none'],
    optional: ['authenticationInfo', 'bookmarksInfo', 'technicalAndInteraction'],
  })
  eq('manifest: no Chrome-only keys or permissions', [
    'externally_connectable' in m,
    'web_accessible_resources' in m,
    'storage' in m,
    (m.permissions ?? []).includes('favicon'),
    existsSync('dist-firefox/managed_schema.json'),
  ], [false, false, false, false, false])
  eq('manifest: the page policy is Chrome\'s default, with no upgrade of http requests', m.content_security_policy, { extension_pages: "script-src 'self'; object-src 'self'" })
  eq('manifest: the new tab, popup, shortcut and go keyword stay', [m.chrome_url_overrides?.newtab, m.action?.default_popup, m.action?.default_area, Object.keys(m.commands ?? {}), m.omnibox?.keyword], ['newtab.html', 'popup.html', 'navbar', ['stash-window'], 'go'])
  eq('manifest: no host permissions', [m.host_permissions ?? [], m.optional_permissions ?? []], [[], []])
  if (chrome) {
    // Everything Chrome asks for, less the favicon permission, and nothing more.
    eq('manifest: the same permissions as Chrome, less favicon', m.permissions, chrome.permissions.filter((p: string) => p !== 'favicon'))
    eq('manifest: same version, name and description keys as Chrome', [m.version, m.name, m.description, m.default_locale], [chrome.version, chrome.name, chrome.description, chrome.default_locale])
  }
  const loader = m.background?.scripts?.[0]
  eq('background: its loader is in the package', !!loader && existsSync(`dist-firefox/${loader}`), true)
  // Nothing in the package may point at the favicon API or load a script from the network.
  const assets = readdirSync('dist-firefox/assets').filter((f) => f.endsWith('.js'))
  const code = assets.map((f) => readFileSync(`dist-firefox/assets/${f}`, 'utf8')).join('\n')
  eq('package: no remote script tags', /<script[^>]+src=["']https?:/i.test(readFileSync('dist-firefox/newtab.html', 'utf8') + readFileSync('dist-firefox/popup.html', 'utf8')), false)
  eq('package: no eval or new Function in our chunks', assets.filter((f) => !f.startsWith('emoji-picker-react')).filter((f) => /\beval\(|new Function\(/.test(readFileSync(`dist-firefox/assets/${f}`, 'utf8'))), [])
  eq('package: the locale rewrite ran', JSON.parse(readFileSync('dist-firefox/_locales/en/messages.json', 'utf8')).extName.message, 'Stackboard: Bookmark Manager & New Tab')
  eq('package: code size sanity (bundle present)', code.length > 100_000, true)
}

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS')
process.exit(fails ? 1 : 0)
