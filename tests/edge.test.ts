// The Edge Add-ons package (npm run build:edge): store texts name Edge, everything else is the Chrome build.
//   npm run build && npm run build:edge
//   npx esbuild tests/edge.test.ts --bundle --platform=node --format=esm --outfile=edge-test.mjs && node edge-test.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { EDGE_DESCRIPTION_MAX, EDGE_NAME_MAX, EDGE_TEXTS, edgeMessages } from '../edge/locales'

let fails = 0
function eq(name: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) fails++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
const files = (dir: string, at = ''): string[] =>
  readdirSync(join(dir, at)).flatMap((f) => (statSync(join(dir, at, f)).isDirectory() ? files(dir, `${at}${f}/`) : [`${at}${f}`]))

const locales = readdirSync('public/_locales').sort()
const edge = locales.map((l) => [l, edgeMessages(l, read(`public/_locales/${l}/messages.json`))] as const)
eq('locales: all 21', edge.length, 21)
eq('locales: no store text names Chrome', edge.filter(([, m]) => /Chrome/.test(JSON.stringify(Object.values(m).map((x) => x.message)))).map(([l]) => l), [])
eq('locales: summaries fit', edge.filter(([, m]) => [...m.extDescription.message].length > EDGE_DESCRIPTION_MAX).map(([l]) => l), [])
const en = edge.find(([l]) => l === 'en')![1]
eq('locales: names fit', edge.filter(([, m]) => [...m.extName.message].length > EDGE_NAME_MAX).map(([l]) => l), [])
eq('locales: English has its own Edge name and summary', [en.extName.message, en.extDescription.message], [EDGE_TEXTS.en.extName, EDGE_TEXTS.en.extDescription])
eq('locales: the English name carries the words people search for', ['Speed Dial', 'New Tab', 'Bookmark', 'Favorites', 'Manager'].filter((w) => !en.extName.message.includes(w)), [])
eq('locales: the short name stays Stackboard', edge.filter(([, m]) => m.extShortName?.message !== 'Stackboard').map(([l]) => l), [])
eq('locales: German', edge.find(([l]) => l === 'de')?.[1].extDescription.message.includes('Edge-Lesezeichen'), true)

eq('builds: dist and dist-edge are there', [existsSync('dist/manifest.json'), existsSync('dist-edge/manifest.json')], [true, true])
eq('package: the manifest is the Chrome one', read('dist-edge/manifest.json'), read('dist/manifest.json'))
eq('package: the same files', files('dist-edge'), files('dist'))
eq(
  'package: only the store texts differ',
  files('dist').filter((f) => !f.startsWith('_locales/') && !readFileSync(join('dist', f)).equals(readFileSync(join('dist-edge', f)))),
  [],
)
eq('package: the English name in the package', read('dist-edge/_locales/en/messages.json').extName.message, EDGE_TEXTS.en.extName)
// 0.9.16: an entry for _favicon/* let any website ask which sites this browser knows (getting the
// icon back, or the grey globe). The board is the extension's own page and needs no entry.
eq('package: websites can reach nothing inside the extension', ['dist', 'dist-edge'].map((d) => 'web_accessible_resources' in read(`${d}/manifest.json`)), [false, false])
eq('package: the locale rewrite ran', locales.filter((l) => /Chrome/.test(readFileSync(`dist-edge/_locales/${l}/messages.json`, 'utf8').replace(/"description": "[^"]*"/g, ''))), [])

// JSX drops a line break after {value}: words on the next line need {' '} or they stick to it (R5-1).
eq(
  'source: no browser or store name runs into the next word',
  (readdirSync('src', { recursive: true }) as string[])
    .filter((f) => f.endsWith('.tsx'))
    .flatMap((f) => (readFileSync(join('src', f), 'utf8').match(/\{(?:STORE_NAME|BROWSER|BOOKMARKS|BOOKMARKS_PAGE|OTHER_BOOKMARKS|KEEP_PROMPT)\}[ \t]*\r?\n[ \t]*[\w&"'(].*/g) ?? []).map((m) => `${f}: ${m.replace(/\s+/g, ' ')}`)),
  [],
)

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS')
process.exit(fails ? 1 : 0)
