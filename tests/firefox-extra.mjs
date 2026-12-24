// Extra Firefox checks (Firefox port): enterprise policy through storage.managed, the trial's daily
// snapshot, and an auto-archive run in the event page. Same setup as firefox-smoke.mjs:
//   node firefox-extra.mjs <firefox.exe> <add-on dir> <work dir>
// The policy goes in <firefox dir>/distribution/policies.json for this run only (removed at the end).
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const [FIREFOX, DIST, WORK] = process.argv.slice(2)
const GECKO = 'stackboard@getstackboard.com'
const UUID = '9b8a7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let passed = 0
let failed = 0
const check = (name, ok, detail = '') => {
  ok ? passed++ : failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `\n      ${String(detail).slice(0, 500)}`}`)
}
const PROFILE = path.join(WORK, 'profile')
fs.rmSync(PROFILE, { recursive: true, force: true })
fs.mkdirSync(PROFILE, { recursive: true })

const DISTRIBUTION = path.join(path.dirname(FIREFOX), 'distribution')
const POLICIES = path.join(DISTRIBUTION, 'policies.json')
if (fs.existsSync(POLICIES)) throw new Error(`${POLICIES} exists already: not touching it`)
fs.mkdirSync(DISTRIBUTION, { recursive: true })
fs.writeFileSync(
  POLICIES,
  JSON.stringify({
    policies: {
      '3rdparty': {
        Extensions: {
          [GECKO]: {
            companyName: 'Acme School',
            announcement: { text: 'Welcome back to school', id: 'probe-1' },
            lock: { rating: true, ai: true },
            goLinks: { wiki: 'https://wiki.example.org/' }, // a name-to-address map, as public/managed_schema.json says
            spaces: [{ name: 'School', emoji: '🏫', stacks: [{ name: 'Daily', links: [{ title: 'Timetable', url: 'https://timetable.example.org/' }] }] }],
          },
        },
      },
    },
  }),
)

const pages = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html')
  res.end(`<title>Idle ${req.url}</title>`)
})
await new Promise((r) => pages.listen(0, '127.0.0.1', r))
const LOCAL = `http://127.0.0.1:${pages.address().port}`

const browser = await puppeteer.launch({
  browser: 'firefox',
  executablePath: FIREFOX,
  headless: true,
  userDataDir: PROFILE,
  defaultViewport: null,
  args: ['--width=1400', '--height=900'],
  env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
  extraPrefsFirefox: {
    'extensions.webextensions.uuids': JSON.stringify({ [GECKO]: UUID }),
    'browser.newtabpage.enabled': true,
    // No outside network for this probe at all.
    'network.proxy.type': 1,
    'network.proxy.http': '127.0.0.1',
    'network.proxy.http_port': 9,
    'network.proxy.ssl': '127.0.0.1',
    'network.proxy.ssl_port': 9,
  },
})
const errors = []
try {
  await browser.installExtension(DIST)
  const find = async () => {
    for (let i = 0; i < 60; i++) {
      for (const p of await browser.pages()) if ((await p.evaluate(() => location.href).catch(() => '')).startsWith(`moz-extension://${UUID}/newtab.html`)) return p
      await sleep(250)
    }
    return null
  }
  const control = await find()
  control.on('pageerror', (e) => errors.push(e.message))

  // 1. Policy: storage.managed from policies.json (no schema in the Firefox manifest).
  const managed = await control.evaluate(() => chrome.storage.managed.get(null).then((v) => v, (e) => ({ error: String(e?.message ?? e) })))
  check('storage.managed reads the add-on\'s 3rdparty policy (no managed_schema needed)', managed?.companyName === 'Acme School', JSON.stringify(managed).slice(0, 300))
  // A fresh tab, a few seconds on (the install tab may paint before the policy answers, then refresh).
  await control.evaluate(() => chrome.tabs.create({ active: true }))
  await sleep(5000)
  const board = await control.evaluate(() => ({
    bar: document.body.textContent.includes('Welcome back to school'),
    space: [...document.querySelectorAll('aside button')].some((b) => b.textContent.includes('School')),
  }))
  check('the company announcement and the read-only company space show', board.bar && board.space, JSON.stringify(board))
  const go = await control.evaluate(() => chrome.runtime.sendMessage({ type: 'go-suggest', text: 'wiki', fresh: true }))
  check('go links include the policy\'s names (event page reads managed storage)', Array.isArray(go) && go.some((s) => s.content === 'https://wiki.example.org/'), JSON.stringify(go).slice(0, 200))

  // 2. The trial's daily snapshot, a few seconds after a board loads.
  await control.evaluate(async () => {
    const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
    const space = await chrome.bookmarks.create({ parentId: root.id, title: '🧪 Snap' })
    const stack = await chrome.bookmarks.create({ parentId: space.id, title: 'Links' })
    await chrome.bookmarks.create({ parentId: stack.id, title: 'One', url: 'https://one.example.org/' })
  })
  await control.evaluate(() => chrome.tabs.create({ active: true }))
  await sleep(9000)
  const days = await control.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open('stackboard-snapshots', 1)
        req.onerror = () => resolve({ error: String(req.error) })
        req.onsuccess = () => {
          const db = req.result
          if (!db.objectStoreNames.contains('days')) return resolve({ stores: [...db.objectStoreNames] })
          const all = db.transaction('days').objectStore('days').getAllKeys()
          all.onsuccess = () => resolve({ keys: all.result })
          all.onerror = () => resolve({ error: String(all.error) })
        }
      }),
  )
  check('the trial takes today\'s snapshot in IndexedDB', Array.isArray(days.keys) && days.keys.length >= 1, JSON.stringify(days))

  // 3. Auto-archive in the event page: background tabs idle past the limit go into the Stash space.
  await control.evaluate(() => chrome.storage.sync.set({ proArchive: { afterMs: 6 * 3600 * 1000 } }))
  const ids = await control.evaluate(async (LOCAL) => {
    const out = []
    for (const n of [1, 2]) out.push((await chrome.tabs.create({ url: `${LOCAL}/a${n}`, active: false })).id)
    return out
  }, LOCAL)
  await sleep(2500)
  const diag = await control.evaluate(async (ids) => {
    const tabs = await Promise.all(ids.map((id) => chrome.tabs.get(id)))
    const session = await chrome.storage.session.get(null)
    const local = await chrome.storage.local.get('archiveRanAt')
    return { now: Date.now(), tabs: tabs.map((t) => ({ lastAccessed: t.lastAccessed, active: t.active, url: t.url, groupId: t.groupId, status: t.status })), session: JSON.stringify(session).slice(0, 300), ran: local.archiveRanAt ?? null }
  }, ids)
  console.log('archive diag', JSON.stringify(diag))
  // The board's own check already ran (it runs at most every 15 minutes): clear that mark for this run.
  await control.evaluate(() => chrome.storage.local.remove('archiveRanAt'))
  const run = await control.evaluate(() => chrome.runtime.sendMessage({ type: 'archive', afterMs: 1000 }))
  await sleep(1500)
  const after = await control.evaluate(async (ids) => {
    const open = (await chrome.tabs.query({})).filter((t) => ids.includes(t.id)).length
    const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
    const [sub] = await chrome.bookmarks.getSubTree(root.id)
    const stash = sub.children.find((c) => c.title.includes('Stash'))
    return { open, stacks: stash?.children.map((s) => `${s.title}:${(s.children ?? []).length}`) ?? null }
  }, ids)
  check('auto-archive runs in the event page: idle background tabs saved and closed', !!run && after.open === 0 && (after.stacks ?? []).some((s) => s.startsWith('Archived')), JSON.stringify({ run, after }))
  check('no page errors', errors.length === 0, errors.join(' | '))
} catch (err) {
  failed++
  console.log(`ERROR ${err?.stack ?? err}`)
} finally {
  await browser.close().catch(() => {})
  pages.close()
  fs.rmSync(POLICIES, { force: true })
  try {
    fs.rmdirSync(DISTRIBUTION)
  } catch {}
  console.log(`policies.json removed: ${!fs.existsSync(POLICIES)}`)
  console.log(`\n${passed} passed, ${failed} failed`)
}
