// Firefox smoke test for Stackboard (Firefox port, 16 Nov 2026).
//   node firefox-smoke.mjs <firefox.exe> <dist-firefox or unzipped add-on> <work dir> [--quick]
// Setup, in a folder outside this repo: npm i puppeteer-core@25 @puppeteer/browsers, then
// npx @puppeteer/browsers install firefox@stable (and firefox@esr_140.17.0esr for the minimum version);
// copy this file there so the puppeteer-core import resolves. Nothing is installed system-wide.
// Firefox runs through puppeteer-core over WebDriver BiDi with the add-on as a temporary add-on.
// Every connection outside this computer goes to a local proxy that logs it and refuses it, so nothing
// leaves the machine and the log shows exactly which hosts the add-on tried to reach. Test pages come
// from a server on 127.0.0.1 (Firefox never proxies localhost). Real clicks and keys (BiDi input
// actions) drive the board, because Firefox only shows its consent prompt for trusted input.
// BiDi notes: extension pages need MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1, can't be navigated to directly
// (the add-on's install tab and tabs.create({}) open them), report their URL as about:blank to
// puppeteer (ask location.href), and refuse setViewport (size the window with --width/--height).
// --quick: the minimum-version subset (install, new tab, root folder, import, stash, tab groups).
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const [FIREFOX, DIST, WORK] = process.argv.slice(2)
const QUICK = process.argv.includes('--quick')
if (!FIREFOX || !DIST || !WORK) throw new Error('usage: node smoke.mjs <firefox.exe> <dist-firefox> <work dir> [--quick]')
const GECKO = 'stackboard@getstackboard.com'
const UUID = '7a6f3c2e-1b4d-4e8f-9a0b-5c6d7e8f9a0b'
const BASE = `moz-extension://${UUID}/`
const NTP = `${BASE}newtab.html`
const PROFILE = path.join(WORK, 'profile')
const SHOTS = path.join(WORK, 'shots')
fs.rmSync(PROFILE, { recursive: true, force: true })
fs.mkdirSync(PROFILE, { recursive: true })
fs.mkdirSync(SHOTS, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let passed = 0
let failed = 0
function check(name, ok, detail = '') {
  if (ok) passed++
  else failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `\n      ${String(detail).slice(0, 600)}`}`)
}

// ---------- local pages and the refusing proxy ----------
const pages = http.createServer((req, res) => {
  const n = (req.url.match(/\/p\/(\w+)/) ?? [])[1] ?? 'x'
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(`<!doctype html><title>Local page ${n}</title><h1>Local page ${n}</h1>`)
})
await new Promise((r) => pages.listen(0, '127.0.0.1', r))
const LOCAL = `http://127.0.0.1:${pages.address().port}`

const outside = [] // { host, at }
const proxy = http.createServer((req, res) => {
  let host = req.headers.host ?? ''
  try {
    host = new URL(req.url).host
  } catch {}
  outside.push({ host, at: Date.now(), url: req.url })
  res.writeHead(403)
  res.end()
})
proxy.on('connect', (req, socket) => {
  outside.push({ host: req.url, at: Date.now() })
  socket.end('HTTP/1.1 403 Forbidden\r\n\r\n')
})
await new Promise((r) => proxy.listen(0, '127.0.0.1', r))
const PROXY_PORT = proxy.address().port
const hostsSince = (t) => [...new Set(outside.filter((o) => o.at >= t).map((o) => o.host.replace(/:443$/, '')))]

const browser = await puppeteer.launch({
  browser: 'firefox',
  executablePath: FIREFOX,
  headless: true,
  userDataDir: PROFILE,
  // BiDi can't set a viewport on extension pages (privileged scope): size the window instead.
  defaultViewport: null,
  args: ['--width=1400', '--height=900'],
  // Extension pages are privileged documents: BiDi scripts them only with system access on.
  env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
  extraPrefsFirefox: {
    'extensions.webextensions.uuids': JSON.stringify({ [GECKO]: UUID }),
    // puppeteer blanks new tabs, which also hides an add-on's new tab page.
    'browser.newtabpage.enabled': true,
    // Answer Firefox's data collection prompt with Allow, as a person would (the decline path is stubbed per test).
    'extensions.webextOptionalPermissionPrompts': false,
    'network.proxy.type': 1,
    'network.proxy.http': '127.0.0.1',
    'network.proxy.http_port': PROXY_PORT,
    'network.proxy.ssl': '127.0.0.1',
    'network.proxy.ssl_port': PROXY_PORT,
    'network.proxy.no_proxies_on': '',
    'network.proxy.allow_hijacking_localhost': false,
    'browser.shell.checkDefaultBrowser': false,
  },
})
const errors = []
const watched = new WeakSet()
const watch = (p, label) => {
  if (watched.has(p)) return
  watched.add(p)
  p.on('pageerror', (e) => errors.push(`${label}: ${e.message}`))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(`${label} console: ${m.text()}`)
  })
}
const hrefOf = (p) => p.evaluate(() => location.href).catch(() => '')
async function extPages(prefix = BASE) {
  const out = []
  for (const p of await browser.pages()) if ((await hrefOf(p)).startsWith(prefix)) out.push(p)
  return out
}
async function waitFor(fn, ms = 8000, step = 150) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try {
      const v = await fn()
      if (v) return v
    } catch {}
    await sleep(step)
  }
  return null
}
const until = (page, fn, arg, ms = 8000) => waitFor(() => page.evaluate(fn, arg), ms)

/** Opens a real new tab (chrome.tabs.create from the control page) and returns its page once it shows `ready`. */
async function openNtp(control, ready = () => !!document.querySelector('main h1') || !!document.querySelector('[data-welcome]'), tries = 3) {
  const before = new Set(await browser.pages())
  const id = await control.evaluate(async () => (await chrome.tabs.create({ active: true })).id)
  const p = await waitFor(async () => {
    for (const x of await browser.pages()) if (!before.has(x) && (await hrefOf(x)).startsWith(NTP)) return x
    return null
  }, 10000)
  if (!p) {
    // Now and then puppeteer never lists a tab Firefox did open. Another one is tried only when the
    // add-on's own view of that tab shows the board or the welcome screen: a blank tab still fails.
    const drawn = await control.evaluate(async (id) => {
      for (const w of chrome.extension.getViews({ type: 'tab' })) {
        const own = await new Promise((done) => w.chrome.tabs.getCurrent((t) => done(t?.id)))
        if (own === id) return !!w.document.querySelector('main h1, [data-welcome]')
      }
      return false
    }, id)
    if (!drawn || tries < 2) throw new Error('no new tab opened on Stackboard')
    console.log(`RETRY tab ${id} drew Stackboard, but puppeteer never listed it`)
    await control.evaluate((id) => chrome.tabs.remove(id), id)
    return openNtp(control, ready, tries - 1)
  }
  watch(p, 'ntp')
  await p.setViewport({ width: 1400, height: 900 }).catch(() => {})
  await waitFor(() => p.evaluate(ready), 12000)
  await sleep(400)
  return p
}

/** A trusted click on the first element matching `sel` whose text starts with `text` (or the first match),
 *  once it has stood still for a moment: Settings loses a line when the refused "is Tidy on?" answer lands. */
async function click(page, sel, text = null) {
  const place = () =>
    page.evaluate(
      (sel, text) => {
        const el = [...document.querySelectorAll(sel)].find((e) => text === null || e.textContent.trim().startsWith(text))
        if (!el) return null
        el.scrollIntoView({ block: 'center', inline: 'center' })
        const r = el.getBoundingClientRect()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      },
      sel,
      text,
    )
  let box = await place()
  if (!box) return false
  for (let still = 0, t = 0; still < 3 && t < 40; t++) {
    await sleep(100)
    const now = await place()
    if (!now) return false
    still = Math.abs(now.x - box.x) < 1 && Math.abs(now.y - box.y) < 1 ? still + 1 : 0
    box = now
  }
  await page.mouse.click(box.x, box.y)
  return true
}
/** Selects a space in the sidebar by name (its button text starts with the space's emoji). */
async function pickSpace(page, name) {
  await page.evaluate((name) => {
    const b = [...document.querySelectorAll('aside button')].find((x) => x.textContent.trim().endsWith(name) || x.textContent.includes(` ${name}`))
    b?.setAttribute('data-smoke-space', name)
  }, name)
  const ok = await click(page, `[data-smoke-space="${name}"]`)
  await until(page, (n) => (document.querySelector('main h1')?.textContent ?? '').includes(n), name, 5000)
  return ok
}
async function typeIn(page, sel, text) {
  if (!(await click(page, sel))) return false
  await page.keyboard.type(text, { delay: 5 })
  return true
}
const shot = (p, name) => p.screenshot({ path: path.join(SHOTS, `${name}.png`) }).catch(() => {})

let control
try {
  const id = await browser.installExtension(DIST)
  const version = await browser.version()
  console.log(`Firefox ${version}, add-on ${id}, local pages ${LOCAL}, proxy :${PROXY_PORT}`)
  check('installs as a temporary add-on with its gecko id', id === GECKO, id)

  // ---------- 1. install: the add-on opens its own new tab ----------
  control = await waitFor(async () => (await extPages(NTP))[0], 15000)
  check('install opens a Stackboard tab (onInstalled ran in the event page)', !!control)
  if (!control) throw new Error('no install tab')
  watch(control, 'control')
  await control.setViewport({ width: 1400, height: 900 }).catch(() => {})
  await until(control, () => !!document.querySelector('[data-welcome]') || !!document.querySelector('main h1'), null, 12000)
  await shot(control, '01-install-tab')
  const install = await control.evaluate(() => ({
    history: history.length,
    welcome: document.querySelector('main h2')?.textContent ?? null,
    hint: document.querySelector('[data-keep-hint]')?.textContent ?? null,
  }))
  check('the install tab is a fresh new tab showing the welcome screen', install.history === 1 && install.welcome === 'Welcome to Stackboard', JSON.stringify(install))
  if (!QUICK) check('the Keep it hint names Firefox\'s prompt and its button', !!install.hint && install.hint.includes('If Firefox says your new tab has changed') && install.hint.includes('Keep Changes'), install.hint)

  // ---------- 2. the board lives in Other Bookmarks ----------
  const roots = await control.evaluate(async () => {
    const titles = async (id) => (await chrome.bookmarks.getChildren(id)).filter((c) => !c.url).map((c) => c.title)
    return { other: await titles('unfiled_____'), menu: await titles('menu________'), toolbar: await titles('toolbar_____'), cached: (await chrome.storage.local.get('stackableRootId')).stackableRootId }
  })
  check('the Stackboard folder is made in Other Bookmarks (unfiled_____), nowhere else', roots.other.filter((t) => t === 'Stackboard').length === 1 && !roots.menu.includes('Stackboard') && !roots.toolbar.includes('Stackboard'), JSON.stringify(roots))

  // ---------- 3. the reverse trial started on install ----------
  const trial = await waitFor(() => control.evaluate(async () => (await chrome.storage.sync.get('proTrial')).proTrial), 12000)
  check('the 14-day trial starts by itself on install (storage.sync proTrial, auto)', !!trial?.startedAt && trial.auto === true, JSON.stringify(trial))

  // ---------- 4. Firefox bookmarks to copy: toolbar with a separator, a bookmarklet and nested folders ----------
  await control.evaluate(async (LOCAL) => {
    const mk = (parentId, title, url) => chrome.bookmarks.create({ parentId, title, url })
    await mk('toolbar_____', 'Example page', `${LOCAL}/p/1`)
    await chrome.bookmarks.create({ parentId: 'toolbar_____', type: 'separator' })
    await mk('toolbar_____', 'Bookmarklet', 'javascript:void(0)')
    const reading = await mk('toolbar_____', 'Reading')
    await mk(reading.id, 'Wiki page', `${LOCAL}/p/2`)
    await chrome.bookmarks.create({ parentId: reading.id, type: 'separator' })
    const deep = await mk(reading.id, 'Deep')
    await mk(deep.id, 'Docs page', `${LOCAL}/p/3`)
  }, LOCAL)
  const ntp = await openNtp(control, () => !!document.querySelector('[data-welcome="import"] label'))
  await shot(ntp, '02-welcome-import')
  const welcome = await ntp.evaluate(() => ({
    rows: [...document.querySelectorAll('[data-welcome="import"] label')].map((l) => l.textContent),
    ticked: [...document.querySelectorAll('[data-welcome="import"] label')].filter((l) => l.querySelector('input')?.checked).map((l) => l.textContent),
    note: document.querySelector('[data-welcome="import"] p.mt-3')?.textContent ?? '',
    packs: document.querySelectorAll('[data-welcome="packs"] button').length,
    lead: document.querySelector('main p')?.textContent ?? '',
  }))
  check('import lists the Bookmarks Toolbar with its 3 links in 2 stacks', welcome.rows.some((r) => r.includes('Bookmarks Toolbar') && r.includes('3 links') && r.includes('2 stacks')), JSON.stringify(welcome.rows))
  check('import lists the Bookmarks Menu (Firefox\'s default Mozilla Firefox folder)', welcome.rows.some((r) => r.includes('Bookmarks Menu')), JSON.stringify(welcome.rows))
  check('the toolbar is ticked first, like Chrome\'s bookmarks bar', welcome.ticked.length === 1 && welcome.ticked[0].includes('Bookmarks Toolbar'), JSON.stringify(welcome.ticked))
  check('the separators are not counted as links left behind (only the bookmarklet is)', welcome.note.includes('1 bookmarklet or browser page stays behind'), welcome.note)
  check('the welcome copy says Firefox bookmarks and Other Bookmarks', welcome.lead.includes('ordinary Firefox') && (await ntp.evaluate(() => document.body.textContent.includes('Other Bookmarks › Stackboard'))), welcome.lead)
  check('five starter packs on the welcome screen', welcome.packs === 5, String(welcome.packs))
  await click(ntp, '[data-welcome="import"] button', 'Copy 3 links')
  await until(ntp, () => document.querySelector('main h1')?.textContent === 'Bookmarks Toolbar', null, 15000)
  const copied = await control.evaluate(async () => {
    const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
    const [sub] = await chrome.bookmarks.getSubTree(root.id)
    const space = sub.children.find((c) => c.title.includes('Bookmarks Toolbar'))
    const walk = (n) => (n.url ? n.title : { [n.title]: (n.children ?? []).map(walk) })
    return {
      space: space?.title,
      stacks: space?.children.map((st) => `${st.title}:${st.children.length}`),
      reading: JSON.stringify(walk(space.children.find((st) => st.title === 'Reading'))),
      toolbar: (await chrome.bookmarks.getChildren('toolbar_____')).length,
    }
  })
  check('copy makes a space from the toolbar: loose links "On the toolbar", one stack per folder', copied.space === '⭐ Bookmarks Toolbar' && copied.stacks?.join('|') === 'On the toolbar:1|Reading:2', JSON.stringify(copied))
  check('a folder inside a folder stays nested; separators are not copied', copied.reading === JSON.stringify({ Reading: ['Wiki page', { Deep: ['Docs page'] }] }), copied.reading)
  check('the originals stay in the toolbar (4 items, separator included)', copied.toolbar === 4, String(copied.toolbar))
  await shot(ntp, '03-imported')

  if (!QUICK) {
    // ---------- 5. a starter pack from Settings ----------
    await click(ntp, 'aside button', 'Settings')
    await until(ntp, () => !!document.querySelector('[role=dialog]'))
    const importLabel = await ntp.evaluate(() => [...document.querySelectorAll('[role=dialog] button')].some((b) => b.textContent.trim() === 'Copy from Firefox bookmarks'))
    check('Settings offers "Copy from Firefox bookmarks"', importLabel)
    const storageNote = await ntp.evaluate(() => document.querySelector('[role=dialog]')?.textContent ?? '')
    check('Settings says the board is in Firefox bookmarks under Other Bookmarks, and points to the Library', storageNote.includes('Firefox bookmarks under Other Bookmarks') && storageNote.includes('Library (Bookmarks > Manage bookmarks)') && !storageNote.includes('chrome://'), '')
    await click(ntp, '[role=dialog] button', 'Starter packs')
    await sleep(300)
    // The Developer row's Add, with a real click.
    await until(ntp, () => [...document.querySelectorAll('li')].some((li) => li.textContent.includes('Developer')))
    await ntp.evaluate(() => {
      const row = [...document.querySelectorAll('li')].find((li) => li.textContent.includes('Developer'))
      ;[...(row?.querySelectorAll('button') ?? [])].find((b) => b.textContent.includes('Add'))?.setAttribute('data-smoke-add', '1')
    })
    await click(ntp, '[data-smoke-add="1"]')
    await until(ntp, () => document.querySelector('main h1')?.textContent === 'Developer', null, 10000)
    const dev = await control.evaluate(async () => {
      const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
      const [sub] = await chrome.bookmarks.getSubTree(root.id)
      const space = sub.children.find((c) => c.title === '💻 Developer')
      return space ? space.children.map((st) => `${st.title}:${st.children.length}`).join('|') : null
    })
    check('a starter pack adds a ready-made space', dev === 'Code:5|Tools:5|Learn:4', String(dev))
    await ntp.keyboard.press('Escape')
    await sleep(300)
    await ntp.keyboard.press('Escape')
    await sleep(300)

    // ---------- 6. favicons: monogram tiles, no <img>, no network ----------
    const tStart = Date.now()
    await sleep(1500)
    const icons = await ntp.evaluate(() => {
      const cards = [...document.querySelectorAll('main a[href^="http"]')]
      return { cards: cards.length, imgs: cards.filter((a) => a.querySelector('img')).length, tiles: cards.filter((a) => a.querySelector('span[style]')?.textContent?.length === 1).length }
    })
    check('every card shows a monogram tile and no favicon image', icons.cards >= 14 && icons.imgs === 0 && icons.tiles === icons.cards, JSON.stringify(icons))
    const packHosts = await control.evaluate(async () => {
      const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
      const [sub] = await chrome.bookmarks.getSubTree(root.id)
      const space = sub.children.find((c) => c.title === '💻 Developer')
      return space.children.flatMap((st) => st.children.map((b) => new URL(b.url).host))
    })
    const devHosts = hostsSince(tStart)
    check('showing the Developer space contacts none of its 14 sites (no favicons fetched)', packHosts.length === 14 && !devHosts.some((h) => packHosts.includes(h) || /google\.com|gstatic/.test(h)), devHosts.join(', '))

    // ---------- 7. a space, a stack and a bookmark through the dialogs ----------
    await click(ntp, 'button[aria-label="Add space"]')
    await until(ntp, () => !!document.querySelector('[role=dialog] input[placeholder="e.g. Side projects"]'))
    // The emoji picker: native emoji in the Firefox build, so opening it fetches nothing.
    const tPick = Date.now()
    // The icon button sits under the "Icon" label: the dialog's first button of type=button in the form.
    const picker = await ntp.evaluate(() => {
      const b = document.querySelector('[role=dialog] form button[type=button]')
      b?.setAttribute('data-smoke-emoji', '')
      return !!b
    })
    if (picker) {
      await click(ntp, '[data-smoke-emoji]')
      await waitFor(() => ntp.evaluate(() => !!document.querySelector('.EmojiPickerReact, aside.epr-main')), 8000)
      await sleep(1500)
      const imgs = await ntp.evaluate(() => [...document.querySelectorAll('.EmojiPickerReact img')].length)
      const pickHosts = hostsSince(tPick)
      check('the emoji picker opens with system emoji and loads nothing from cdn.jsdelivr.net', imgs === 0 && !pickHosts.some((h) => h.includes('jsdelivr')), `imgs ${imgs}, hosts ${pickHosts.join(', ')}`)
      await click(ntp, '[data-smoke-emoji]')
    } else check('the emoji picker button is there', false)
    await typeIn(ntp, '[role=dialog] input[placeholder="e.g. Side projects"]', 'Firefox Test')
    await click(ntp, '[role=dialog] button', 'Create')
    await until(ntp, () => (document.querySelector('main h1')?.textContent ?? '').includes('Firefox Test'))
    await click(ntp, 'main button', 'Add empty Stack')
    await until(ntp, () => !!document.querySelector('[role=dialog] input[placeholder="e.g. Control Tower"]'))
    await typeIn(ntp, '[role=dialog] input[placeholder="e.g. Control Tower"]', 'Docs')
    await click(ntp, '[role=dialog] button', 'Create')
    await until(ntp, () => [...document.querySelectorAll('main h3')].some((h) => h.textContent === 'Docs'))
    await click(ntp, 'main button', 'Add bookmark')
    await until(ntp, () => !!document.querySelector('[role=dialog] input[placeholder="https://example.com"]'))
    await typeIn(ntp, '[role=dialog] input[placeholder="https://example.com"]', `${LOCAL}/p/four`)
    await typeIn(ntp, '[role=dialog] input[placeholder="Auto from hostname if blank"]', 'Local page four')
    await click(ntp, '[role=dialog] button', 'Add')
    await until(ntp, () => [...document.querySelectorAll('main a[href^="http"]')].some((a) => a.textContent.includes('Local page four')))
    const made = await control.evaluate(async () => {
      const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
      const [sub] = await chrome.bookmarks.getSubTree(root.id)
      const space = sub.children.find((c) => c.title.endsWith('Firefox Test'))
      const docs = space?.children.find((c) => c.title === 'Docs')
      return { space: space?.title, stack: docs?.title, link: docs?.children?.[0]?.title }
    })
    check('New space, Add empty Stack and Add bookmark write Firefox bookmarks', made.stack === 'Docs' && made.link === 'Local page four', JSON.stringify(made))
    await shot(ntp, '04-made')

    // ---------- 8. search ----------
    await typeIn(ntp, 'input[aria-label="Search all spaces"]', 'four')
    const found = await until(ntp, () => [...document.querySelectorAll('main a[href^="http"]')].map((a) => a.textContent).find((t) => t.includes('Local page four')) ?? null)
    check('search finds the new bookmark across spaces', !!found, String(found))
    await ntp.keyboard.press('Escape')
    await sleep(300)

    // ---------- 9. theme: palette and mode ----------
    await click(ntp, 'aside button', 'Settings')
    await until(ntp, () => !!document.querySelector('[data-palette-option="nord"]'))
    await click(ntp, '[data-palette-option="nord"]')
    await sleep(300)
    await click(ntp, '[data-palette-option="catppuccin"]')
    await sleep(200)
    await click(ntp, '[data-appearance] button', 'Dark')
    await sleep(400)
    const theme = await ntp.evaluate(async () => ({ palette: document.documentElement.dataset.palette, scheme: document.documentElement.dataset.scheme, saved: (await chrome.storage.local.get('appearance')).appearance }))
    check('theme switch: Catppuccin in Dark mode, applied and saved', theme.palette === 'catppuccin' && theme.scheme === 'dark' && theme.saved?.palette === 'catppuccin', JSON.stringify(theme))
    await shot(ntp, '05-theme')
    await ntp.keyboard.press('Escape')
    await sleep(300)
    // The next new tab paints in the saved theme from its first frame (theme-boot.js).
    const ntp2 = await openNtp(control)
    const boot = await ntp2.evaluate(() => ({ palette: document.documentElement.dataset.palette, scheme: document.documentElement.dataset.scheme }))
    check('a new tab opens in the saved theme', boot.palette === 'catppuccin' && boot.scheme === 'dark', JSON.stringify(boot))
    await ntp2.close()

    // ---------- 10. a to-do stack (the trial covers it) ----------
    await pickSpace(ntp, 'Firefox Test')
    await sleep(400)
    await click(ntp, 'main button', 'Add empty Stack')
    await until(ntp, () => !!document.querySelector('[role=dialog]'))
    await click(ntp, '[role=dialog] button', 'To-do list')
    await until(ntp, () => !!document.querySelector('[role=dialog] input[placeholder="e.g. This week"]'))
    await typeIn(ntp, '[role=dialog] input[placeholder="e.g. This week"]', 'This week')
    await click(ntp, '[role=dialog] button', 'Create')
    await until(ntp, () => !!document.querySelector('[data-todo-input]'))
    await typeIn(ntp, '[data-todo-input]', 'Ship the Firefox build')
    await ntp.keyboard.press('Enter')
    await sleep(400)
    await ntp.keyboard.type('Write BUILD.md', { delay: 5 })
    await ntp.keyboard.press('Enter')
    await until(ntp, () => document.querySelectorAll('[data-todo-item]').length === 2)
    await click(ntp, '[data-todo-toggle]')
    await sleep(600)
    const todo = await control.evaluate(async () => {
      const all = await chrome.storage.sync.get(null)
      const lists = Object.entries(all).filter(([k]) => k.startsWith('todo:'))
      return lists.map(([k, v]) => ({ k, items: v.items.map((i) => `${i.done ? 'x' : ' '} ${i.text}`) }))
    })
    check('to-do stack: items saved in storage.sync, one done', todo.length === 1 && todo[0].items.length === 2 && todo[0].items.filter((i) => i.startsWith('x')).length === 1, JSON.stringify(todo))
    await shot(ntp, '06-todo')

    // ---------- 10b. to-do items drag (0.9.16) ----------
    {
      const list = await control.evaluate(async () => {
        const { stackableRootId } = await chrome.storage.local.get('stackableRootId')
        const space = await chrome.bookmarks.create({ parentId: stackableRootId, title: '\u{1F9EA} Drag list' })
        const stack = await chrome.bookmarks.create({ parentId: space.id, title: 'Errands' })
        await chrome.bookmarks.create({ parentId: stack.id, title: 'Stackboard to-do list', url: 'https://getstackboard.com/todo#smokedrag0916xx' })
        await chrome.storage.sync.set({ 'todo:smokedrag0916xx': { v: 1, items: ['Alpha', 'Bravo', 'Charlie'].map((text, i) => ({ id: `s${i}`, text, done: false, at: 1 })) } })
        return space.id
      })
      const board = await openNtp(control)
      await pickSpace(board, 'Drag list')
      await until(board, () => document.querySelectorAll('[data-todo-item]').length === 3)
      await sleep(400)
      const spots = await board.evaluate(() => [...document.querySelectorAll('[data-todo-item]')].map((r) => {
        const b = r.getBoundingClientRect()
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
      }))
      await board.mouse.move(spots[0].x, spots[0].y)
      await board.mouse.down()
      for (let i = 1; i <= 10; i++) {
        await board.mouse.move(spots[0].x, spots[0].y + ((spots[2].y + 6 - spots[0].y) * i) / 10)
        await sleep(25)
      }
      await sleep(300)
      const lifted = await board.evaluate(() => document.querySelector('[data-lifted]')?.textContent ?? null)
      await board.mouse.up()
      const order = () => control.evaluate(async () => (await chrome.storage.sync.get('todo:smokedrag0916xx'))['todo:smokedrag0916xx'].items.map((i) => i.text).join(' '))
      await waitFor(async () => (await order()) === 'Bravo Charlie Alpha', 4000)
      const shown = await board.evaluate(() => [...document.querySelectorAll('[data-todo-item]')].map((r) => r.textContent.trim()).join(' '))
      check('to-do list: dragged with the mouse, the first item lands last and the order is saved', lifted === 'Alpha' && (await order()) === 'Bravo Charlie Alpha' && shown === 'Bravo Charlie Alpha', `${lifted} / ${await order()} / ${shown}`)
      await shot(board, '06b-todo-drag')
      await board.close()
      await control.evaluate(async (id) => {
        await chrome.bookmarks.removeTree(id)
        await chrome.storage.sync.remove('todo:smokedrag0916xx')
      }, list)
    }

    // ---------- 11. drag a link down within its stack (Firefox's move index) ----------
    await pickSpace(ntp, 'Developer')
    await sleep(600)
    const codeBefore = await control.evaluate(async () => {
      const [n] = (await chrome.bookmarks.search({ title: 'Code' })).filter((x) => !x.url)
      return (await chrome.bookmarks.getChildren(n.id)).map((c) => c.title)
    })
    const cardBox = (title) =>
      ntp.evaluate((t) => {
        const a = [...document.querySelectorAll('main a[href^="http"]')].find((x) => x.textContent.includes(t))
        a.scrollIntoView({ block: 'center' })
        const r = a.parentElement.getBoundingClientRect()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      }, title)
    const from = await cardBox(codeBefore[0])
    const to = await cardBox(codeBefore[2])
    await ntp.mouse.move(from.x, from.y)
    await ntp.mouse.down()
    for (let i = 1; i <= 14; i++) await ntp.mouse.move(from.x, from.y + ((to.y - from.y + 6) * i) / 14)
    await sleep(300)
    await ntp.mouse.up()
    await sleep(900)
    const codeAfter = await control.evaluate(async () => {
      const [n] = (await chrome.bookmarks.search({ title: 'Code' })).filter((x) => !x.url)
      return (await chrome.bookmarks.getChildren(n.id)).map((c) => c.title)
    })
    const want = [codeBefore[1], codeBefore[2], codeBefore[0], ...codeBefore.slice(3)]
    const domOrder = await ntp.evaluate(() => {
      const col = [...document.querySelectorAll('[id^="stack-"]')].find((c) => c.querySelector('h3')?.textContent === 'Code')
      return [...col.querySelectorAll('a[href^="http"]')].map((a) => a.title.split('\n')[0])
    })
    check('a link dragged two places down lands exactly where it was dropped', JSON.stringify(codeAfter) === JSON.stringify(want), `before ${codeBefore.join(' | ')}\n      after  ${codeAfter.join(' | ')}`)
    check('the board shows the order Firefox stored', JSON.stringify(domOrder) === JSON.stringify(codeAfter), domOrder.join(' | '))

    // ---------- 11b. 0.9.16: Undo of a delete is written by the event page, which Firefox stops when it's idle ----------
    const mixed = await control.evaluate(async () => {
      const [code] = (await chrome.bookmarks.search({ title: 'Code' })).filter((x) => !x.url)
      const parentId = (await chrome.bookmarks.create({ parentId: code.parentId, title: 'Mixed' })).id
      await chrome.bookmarks.create({ parentId, title: 'First', url: 'https://first.example/' })
      await chrome.bookmarks.create({ parentId, type: 'separator' })
      const inside = await chrome.bookmarks.create({ parentId, title: 'Inside' })
      await chrome.bookmarks.create({ parentId: inside.id, title: 'Second', url: 'https://second.example/' })
      return parentId
    })
    const shapeOfMixed = () =>
      control.evaluate(async () => {
        const [n] = (await chrome.bookmarks.search({ title: 'Mixed' })).filter((x) => !x.url)
        if (!n) return null
        const say = (k) => (k.type === 'separator' ? '---' : k.children ? `${k.title}[${k.children.map(say).join(',')}]` : k.title)
        return (await chrome.bookmarks.getSubTree(n.id))[0].children.map(say).join(',')
      })
    await until(ntp, (id) => !!document.querySelector(`#stack-${id}`), mixed)
    await ntp.evaluate((id) => [...document.querySelectorAll(`#stack-${id} button`)].find((b) => /menu|options/i.test(`${b.title} ${b.getAttribute('aria-label')}`))?.click(), mixed)
    await sleep(300)
    await ntp.evaluate((id) => [...document.querySelectorAll(`#stack-${id} button`)].find((b) => /^Delete/.test(b.textContent.trim()))?.click(), mixed)
    const deleted = await waitFor(async () => (await shapeOfMixed()) === null)
    await until(ntp, () => [...document.querySelectorAll('.toast button')].some((b) => b.textContent.trim().startsWith('Undo'))) // it can come up to a fifth of a second after the delete
    await click(ntp, '.toast button', 'Undo')
    await waitFor(async () => (await shapeOfMixed()) === 'First,---,Inside[Second]')
    const undone = await shapeOfMixed()
    check('Undo of a deleted stack brings its links, its separator and its folder back in order', !!deleted && undone === 'First,---,Inside[Second]', JSON.stringify({ deleted, undone }))
    await control.evaluate(async () => {
      for (const n of await chrome.bookmarks.search({ title: 'Mixed' })) await chrome.bookmarks.removeTree(n.id)
    })
  }

  // ---------- 12. Stash this window, with a Firefox tab group ----------
  const windowId = await control.evaluate(async () => (await chrome.tabs.getCurrent()).windowId)
  const opened = await control.evaluate(async (LOCAL) => {
    const tabs = []
    for (const n of [5, 6, 7, 8]) tabs.push(await chrome.tabs.create({ url: `${LOCAL}/p/${n}`, active: false }))
    return tabs.map((t) => t.id)
  }, LOCAL)
  await sleep(2500)
  const grouped = await control.evaluate(async (ids) => {
    if (!chrome.tabs.group) return 'no tabs.group'
    const gid = await chrome.tabs.group({ tabIds: ids.slice(0, 2) })
    await chrome.tabGroups.update(gid, { title: 'Group A', color: 'green' })
    return (await chrome.tabGroups.get(gid)).title
  }, opened)
  check('Firefox tab groups: tabs.group and tabGroups.update work', grouped === 'Group A', String(grouped))
  const stash = await control.evaluate((windowId) => chrome.runtime.sendMessage({ type: 'stash', windowId, close: true }), windowId)
  await sleep(2000)
  const stashed = await control.evaluate(async () => {
    const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
    const [sub] = await chrome.bookmarks.getSubTree(root.id)
    const space = sub.children.find((c) => c.title.includes('Stash'))
    return space ? { space: space.title, stacks: space.children.map((s) => `${s.title}:${(s.children ?? []).map((c) => c.title).join(',')}`) } : null
  })
  check('the event page stashes the window (one stack per tab group, one for the rest)', !!stashed && stashed.stacks.some((s) => s.startsWith('Group A:') && s.includes('Local page 5') && s.includes('Local page 6')) && stashed.stacks.some((s) => !s.startsWith('Group A:') && s.includes('Local page 7') && s.includes('Local page 8')), JSON.stringify({ stash, stashed }))
  const left = await control.evaluate(async (ids) => (await chrome.tabs.query({})).filter((t) => ids.includes(t.id)).length, opened)
  check('stash and close closes the saved tabs', left === 0, `${left} still open`)
  const landing = await waitFor(async () => {
    for (const p of await extPages(NTP)) if (p !== control && (await p.evaluate(() => (document.querySelector('main h1')?.textContent ?? '').includes('Stash')).catch(() => false))) return p
    return null
  }, 8000)
  check('a new tab opens on the Stash space', !!landing)

  // ---------- 13. open a stack as a tab group ----------
  if (landing) {
    watch(landing, 'landing')
    await landing.setViewport({ width: 1400, height: 900 }).catch(() => {})
    const before = await control.evaluate(async () => (await chrome.tabs.query({})).map((t) => t.id))
    const ok = await landing.evaluate(() => {
      const col = [...document.querySelectorAll('[id^="stack-"]')].find((c) => c.querySelector('h3')?.textContent === 'Group A')
      const b = col?.querySelector('button[aria-label^="Open all"]')
      b?.click()
      return !!b
    })
    await sleep(2500)
    const reopened = await control.evaluate(async (before) => {
      const fresh = (await chrome.tabs.query({})).filter((t) => !before.includes(t.id))
      const gids = [...new Set(fresh.map((t) => t.groupId))]
      const title = gids.length === 1 && gids[0] >= 0 ? (await chrome.tabGroups.get(gids[0])).title : null
      await chrome.tabs.remove(fresh.map((t) => t.id))
      return { n: fresh.length, gids, title }
    }, before)
    check('Open all opens the stack as a Firefox tab group named after it', ok && reopened.n === 2 && reopened.title === 'Group A', JSON.stringify(reopened))
  }

  if (!QUICK) {
    // ---------- 14. go links: suggestions, and the search fallback through search.query ----------
    const sugg = await control.evaluate(() => chrome.runtime.sendMessage({ type: 'go-suggest', text: 'local page', fresh: true }))
    check('go links: the event page suggests board links by name', Array.isArray(sugg) && sugg.some((s) => s.description.includes('Local page')), JSON.stringify(sugg).slice(0, 300))
    const tSearch = Date.now()
    const beforeTabs = await control.evaluate(async () => (await chrome.tabs.query({})).map((t) => t.id))
    const searched = await control.evaluate(() => chrome.runtime.sendMessage({ type: 'go-open', text: 'stackboard firefox smoke', fresh: true }))
    await sleep(2500)
    const searchTab = await control.evaluate(async (beforeTabs) => {
      const fresh = (await chrome.tabs.query({})).filter((t) => !beforeTabs.includes(t.id))
      const out = fresh.map((t) => t.url ?? t.title)
      await chrome.tabs.remove(fresh.map((t) => t.id))
      return out
    }, beforeTabs)
    check('go links: no match falls back to the default search engine (search.query)', searched?.searched === 'stackboard firefox smoke' && (searchTab.some((u) => /stackboard(\+|%20)firefox/.test(u)) || hostsSince(tSearch).length > 0), JSON.stringify({ searched, searchTab, hosts: hostsSince(tSearch) }))

    // ---------- 15. Pro: the trial, a key, and Firefox's consent ----------
    const board = await openNtp(control)
    await click(board, 'aside button', 'Settings')
    await until(board, () => !!document.querySelector('[data-pro]'))
    await board.evaluate(() => document.querySelector('[data-pro]')?.scrollIntoView())
    await sleep(500)
    await shot(board, '07-pro-trial')
    const proCard = await board.evaluate(() => document.querySelector('[data-pro]')?.textContent ?? '')
    check('Settings shows the running trial', /trial/i.test(proCard), proCard.slice(0, 200))

    // 15a. A declined consent: Firefox's prompt answers no (stubbed). Nothing goes to Polar.
    await board.evaluate(() => {
      window.__realRequest = chrome.permissions.request
      chrome.permissions.request = () => Promise.resolve(false)
    })
    const tDecline = Date.now()
    await typeIn(board, '[data-pro-key] input', 'SB-SMOKE-TEST-0000')
    await click(board, '[data-pro-key] button[type=submit]')
    const declined = await until(board, () => document.querySelector('[data-pro]')?.textContent.includes('Firefox needs your OK') ?? false)
    await sleep(1500)
    check('a declined consent stops the key check: Stackboard says so and sends nothing to Polar', !!declined && !hostsSince(tDecline).some((h) => h.includes('polar.sh')), hostsSince(tDecline).join(', '))
    // 15b. Allowed (the test pref answers Allow): the key goes to Polar (refused by the proxy: offline).
    await board.evaluate(() => {
      chrome.permissions.request = window.__realRequest
    })
    const tAllow = Date.now()
    await click(board, '[data-pro-key] button[type=submit]')
    await until(board, () => document.querySelector('[data-pro]')?.textContent.includes("Couldn't reach Polar") ?? false, null, 15000)
    const granted = await board.evaluate(async () => (await chrome.permissions.getAll()).data_collection)
    check('with consent the key check goes to api.polar.sh (refused here: offline)', hostsSince(tAllow).includes('api.polar.sh') && granted.includes('authenticationInfo'), `${hostsSince(tAllow).join(', ')} | granted ${JSON.stringify(granted)}`)

    // 15c. Buy links: no labels without technicalAndInteraction, labels with it.
    const buyTab = async (label = 'Get Pro for') => {
      const beforeIds = await control.evaluate(async () => (await chrome.tabs.query({})).map((t) => t.id))
      await board.evaluate(() => document.querySelector('[data-pro]')?.scrollIntoView())
      await click(board, '[data-pro] button', label)
      await sleep(2000)
      return control.evaluate(async (beforeIds) => {
        const fresh = (await chrome.tabs.query({})).filter((t) => !beforeIds.includes(t.id))
        const urls = fresh.map((t) => t.url)
        await chrome.tabs.remove(fresh.map((t) => t.id))
        return urls
      }, beforeIds)
    }
    const plain = await buyTab()
    check('Get Pro opens Polar\'s checkout with no labels until the person allows interaction data', plain.length === 1 && plain[0].startsWith('https://buy.polar.sh/') && !plain[0].includes('utm_'), JSON.stringify(plain))
    await board.evaluate(() => {
      const b = document.createElement('button')
      b.id = 'smoke-grant'
      b.textContent = 'grant'
      b.style.cssText = 'position:fixed;left:4px;top:4px;z-index:2147483647;width:60px;height:30px'
      b.onclick = () => chrome.permissions.request({ data_collection: ['technicalAndInteraction'] }).then((ok) => (b.dataset.ok = String(ok)))
      document.body.appendChild(b)
    })
    await click(board, '#smoke-grant')
    await sleep(800)
    const grant = await board.evaluate(async () => ({ ok: document.getElementById('smoke-grant')?.dataset.ok, dc: (await chrome.permissions.getAll()).data_collection }))
    // After a checkout the card shows the finishing steps: its button reopens the checkout.
    const labelled = await buyTab('Back to checkout')
    const u = labelled[0] ? new URL(labelled[0]) : null
    check('with that consent the checkout carries the labels (a temporary add-on says extension-dev)', grant.dc.includes('technicalAndInteraction') && !!u && u.searchParams.get('utm_source') === 'extension-dev' && u.searchParams.get('utm_medium') === 'settings-pending', JSON.stringify({ grant, labelled }))

    // 15d. Tidy: Firefox asks first; declined sends nothing, allowed goes to getstackboard.com.
    // Until that OK even "is Tidy on?" goes unasked, so the button shows without an answer.
    await board.keyboard.press('Escape')
    const tidyTab = await openNtp(control)
    await pickSpace(tidyTab, 'Developer')
    const tidyShown = await until(tidyTab, () => !!document.querySelector('[data-tidy-button]'), null, 8000)
    check('the free tidy button shows on a space with links', !!tidyShown)
    check('nothing was asked of getstackboard.com before the person allowed it', !outside.some((o) => o.host.startsWith('getstackboard.com')), JSON.stringify(outside.filter((o) => o.host.startsWith('getstackboard.com'))))
    if (tidyShown) {
      await tidyTab.evaluate(() => {
        window.__realRequest = chrome.permissions.request
        chrome.permissions.request = () => Promise.resolve(false)
      })
      const tT = Date.now()
      await click(tidyTab, '[data-tidy-button]')
      const toast = await until(tidyTab, () => document.querySelector('.toast')?.textContent ?? null)
      await sleep(1200)
      check('Tidy with consent declined: a clear toast, nothing sent to getstackboard.com', !!toast && toast.includes('Nothing was sent') && !hostsSince(tT).some((h) => h.includes('getstackboard.com')), `${toast} | ${hostsSince(tT).join(', ')}`)
      await tidyTab.evaluate(() => {
        chrome.permissions.request = window.__realRequest
      })
      await sleep(7000) // the toast goes
      const tT2 = Date.now()
      await click(tidyTab, '[data-tidy-button]')
      const notice = await until(tidyTab, () => !!document.querySelector('[data-tidy-notice]'), null, 6000)
      if (notice) await click(tidyTab, '[data-tidy-continue]')
      await sleep(3000)
      const granted2 = await tidyTab.evaluate(async () => (await chrome.permissions.getAll()).data_collection)
      check('Tidy with consent: Firefox records bookmarksInfo, then the notice, then the request to getstackboard.com', !!notice && granted2.includes('bookmarksInfo') && hostsSince(tT2).includes('getstackboard.com'), `${hostsSince(tT2).join(', ')} | ${JSON.stringify(granted2)}`)
    }

    // ---------- 16. rating and share links point at AMO ----------
    await click(board, 'aside button', 'Settings')
    await until(board, () => [...document.querySelectorAll('[role=dialog] button')].some((b) => b.textContent.includes('Copy link to share')))
    await click(board, '[role=dialog] button', 'Copy link to share')
    await sleep(600)
    const share = await board.evaluate(() => document.querySelector('[role=dialog]')?.textContent.match(/https:\/\/addons\.mozilla\.org\S*/)?.[0] ?? (document.querySelector('[role=dialog]')?.textContent.includes('Link copied') ? 'copied' : null))
    const rateIds = await control.evaluate(async () => (await chrome.tabs.query({})).map((t) => t.id))
    await click(board, '[role=dialog] button', 'Rate it')
    await sleep(1500)
    const rate = await control.evaluate(async (ids) => {
      const fresh = (await chrome.tabs.query({})).filter((t) => !ids.includes(t.id))
      const urls = fresh.map((t) => t.url)
      await chrome.tabs.remove(fresh.map((t) => t.id))
      return urls
    }, rateIds)
    check('Rate it opens the add-on\'s AMO page', rate.length === 1 && rate[0] === `https://addons.mozilla.org/firefox/addon/${'stackboard@getstackboard.com'}/`, JSON.stringify({ rate, share }))
    await board.keyboard.press('Escape')

    // 17. A manual trial: take the auto trial away and start one from Settings.
    await control.evaluate(async () => {
      await chrome.storage.local.remove('proCheckout') // the finishing steps would stand in for the card
      await chrome.storage.sync.remove('proTrial')
    })
    const fresh = await openNtp(control)
    await click(fresh, 'aside button', 'Settings')
    await until(fresh, () => !!document.querySelector('[data-pro-trial]'), null, 8000)
    await sleep(1500) // the refused "is Tidy on?" answer takes a line away above the button: click once it stands still
    await click(fresh, '[data-pro-trial]')
    const manual = await waitFor(() => control.evaluate(async () => (await chrome.storage.sync.get('proTrial')).proTrial), 6000)
    check('Try it free for 14 days starts the trial from Settings', !!manual?.startedAt && !manual.auto, JSON.stringify(manual))
    // Give Pro, get Pro (0.9.13) is off in Firefox: no section, no cards, no calls (lib/referral.ts REF_OFF).
    const ref = await fresh.evaluate(() => ({ pro: !!document.querySelector('[role=dialog]')?.textContent.includes('Stackboard Pro'), section: !!document.querySelector('[data-referral]') }))
    check('Settings has no Give Pro, get Pro section', ref.pro && !ref.section, JSON.stringify(ref))
    check('the package never asks for browsing activity', await fresh.evaluate(() => !JSON.stringify(chrome.runtime.getManifest()).includes('browsingActivity')))
    check('Settings offers Arc and Firefox as places to copy from', await fresh.evaluate(() => {
      const t = [...document.querySelectorAll('[role=dialog] button')].map((b) => b.textContent.trim())
      return t.some((x) => x.includes('Arc')) && !t.some((x) => /Chrome/.test(x))
    }))

    // Clean-up > Check links asks Firefox before any site on the board hears from it.
    const siteHosts = await control.evaluate(async () => {
      const [sub] = await chrome.bookmarks.getSubTree('unfiled_____')
      const all = (n) => (n.url ? [n.url] : (n.children ?? []).flatMap(all))
      return [...new Set(all(sub).filter((u) => u.startsWith('https://')).map((u) => new URL(u).host))]
    })
    await fresh.evaluate(() => document.querySelector('[data-cleanup-open]')?.click())
    await until(fresh, () => !!document.querySelector('[data-cleanup]'))
    await fresh.evaluate(() => [...document.querySelectorAll('[data-cleanup] [role=radio]')].find((b) => b.textContent.startsWith("Can't be reached"))?.click())
    const checkShown = await until(fresh, () => !!document.querySelector('[data-cleanup-check]'))
    await fresh.evaluate(() => {
      window.__realRequest = chrome.permissions.request
      chrome.permissions.request = () => Promise.resolve(false)
    })
    const tC = Date.now()
    await click(fresh, '[data-cleanup-check]')
    const refused = await until(fresh, () => document.querySelector('.toast')?.textContent ?? null)
    await sleep(1500)
    const heard = hostsSince(tC).filter((h) => siteHosts.includes(h))
    check('Check links with consent declined: says so and contacts no site', !!checkShown && !!refused && refused.includes('Nothing was sent') && heard.length === 0, `${checkShown} | ${refused} | ${heard.join(', ')}`)
    await fresh.evaluate(() => {
      chrome.permissions.request = window.__realRequest
    })
    const mark = outside.length
    // A site that only speaks http, like a router or a NAS: it must be asked over http.
    await control.evaluate(async () => {
      const [link] = await chrome.bookmarks.search('Local page four')
      await chrome.bookmarks.create({ parentId: link.parentId, title: 'Old router', url: 'http://plain-http.invalid/' })
    })
    await sleep(1500)
    const tC2 = Date.now()
    await click(fresh, '[data-cleanup-check]')
    await until(fresh, () => !!document.querySelector('[data-cleanup-checked]'), null, 60000)
    const checkedHosts = hostsSince(tC2).filter((h) => siteHosts.includes(h))
    check('Check links with consent: asks the sites on the board', checkedHosts.length > 0, hostsSince(tC2).join(', '))
    const plainHttp = outside.slice(mark).filter((o) => o.host.startsWith('plain-http.invalid'))
    check('Check links asks an http-only site over http', plainHttp.length > 0 && plainHttp.every((o) => o.url?.startsWith('http://')), JSON.stringify(plainHttp))
    await sleep(1500)
    outside.splice(mark) // the board's own sites, asked for just now: not strays
    await fresh.keyboard.press('Escape')

    // ---------- 14. the reveal, both first-run arms (0.9.9, 0.9.14) ----------
    // An empty board and a toolbar worth showing: 12 links in 3 folders.
    await control.evaluate(async (LOCAL) => {
      const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
      for (const c of await chrome.bookmarks.getChildren(root.id)) await (c.url ? chrome.bookmarks.remove(c.id) : chrome.bookmarks.removeTree(c.id))
      for (const f of ['Work', 'Home', 'Travel']) {
        const folder = await chrome.bookmarks.create({ parentId: 'toolbar_____', title: f })
        for (let i = 1; i <= 4; i++) await chrome.bookmarks.create({ parentId: folder.id, title: `${f} ${i}`, url: `${LOCAL}/p/${f}${i}` })
      }
    }, LOCAL)
    const playInstall = (day) => control.evaluate((at) => chrome.runtime.sendMessage({ type: 'e2e-installed-at', at }), Date.UTC(2026, 11, day, 20))
    const odd = await playInstall(21)
    const oddTab = await openNtp(control)
    const oddView = await oddTab.evaluate(() => ({ reveal: !!document.querySelector('[data-reveal]'), welcome: !!document.querySelector('[data-welcome]'), from: document.body.textContent.includes('From Firefox'), chrome: document.body.textContent.includes('From Chrome') }))
    check('an odd install date gets the welcome screen, which copies "From Firefox"', odd?.arm === 'welcome' && oddView.welcome && !oddView.reveal && oddView.from && !oddView.chrome, JSON.stringify({ odd, oddView }))
    const even = await playInstall(22)
    const rev = await openNtp(control, () => !!document.querySelector('[data-reveal]'))
    await shot(rev, '14-reveal')
    const revText = await rev.evaluate(() => document.querySelector('[data-reveal]')?.textContent ?? '')
    check('an even install date gets the reveal, made from the Firefox toolbar', even?.arm === 'reveal' && revText.includes('Made from your bookmarks toolbar'), JSON.stringify({ even, revText: revText.slice(0, 300) }))
    check('the reveal names Firefox and its Keep Changes button, never Chrome', revText.includes('If Firefox says your new tab has changed') && revText.includes('Keep Changes') && revText.includes('Firefox bookmarks') && !revText.includes('Chrome'), revText.slice(0, 600))
    await click(rev, '[data-reveal] button', 'Use this board')
    const kept = await waitFor(() => control.evaluate(async () => {
      const root = (await chrome.bookmarks.getChildren('unfiled_____')).find((k) => k.title === 'Stackboard' && !k.url)
      const [sub] = await chrome.bookmarks.getSubTree(root.id)
      const stacks = (sub.children[0]?.children ?? []).map((s) => s.title)
      // The reveal puts an emoji before a stack's name.
      return ['On the toolbar', 'Work', 'Home', 'Travel'].every((f) => stacks.some((s) => s.endsWith(f))) ? stacks : null
    }), 15000)
    check('Use this board writes it as Firefox bookmarks', !!kept, JSON.stringify(kept))

    // ---------- 14b. a second computer: a key in sync is left alone, and pasting one asks and sends ----------
    await control.evaluate(async () => {
      await chrome.permissions.remove({ data_collection: ['authenticationInfo'] })
      await chrome.storage.local.remove(['proLicense', 'proCheckout'])
      await chrome.storage.sync.set({ proKey: { key: 'SB-SMOKE-TEST-0000' }, proTrial: { startedAt: Date.now() - 5 * 86_400_000, auto: true } })
    })
    const tK = Date.now()
    const second = await openNtp(control)
    await sleep(5000)
    check('a key in sync is left alone: nothing goes to Polar', !hostsSince(tK).some((h) => h.includes('polar.sh')), hostsSince(tK).join(', '))
    await click(second, 'aside button', 'Settings')
    await until(second, () => !!document.querySelector('[data-pro-key]'), null, 6000)
    const plain2 = await second.evaluate(() => ({ state: document.querySelector('[data-pro]')?.dataset.pro, form: !!document.querySelector('[data-pro-key] input') }))
    check('a second computer shows its trial and a place to paste the key', plain2.state === 'trial' && plain2.form, JSON.stringify(plain2))
    await typeIn(second, '[data-pro-key] input', 'SB-SMOKE-TEST-0000')
    await click(second, '[data-pro-key] button', 'Activate')
    await waitFor(() => hostsSince(tK).includes('api.polar.sh'), 8000)
    const after = await second.evaluate(async () => ({ typed: document.querySelector('[data-pro-key] input')?.value, note: [...document.querySelectorAll('[data-pro] .text-danger')].map((e) => e.textContent), dc: (await chrome.permissions.getAll()).data_collection }))
    check('pasting it there sends it to Polar', hostsSince(tK).includes('api.polar.sh'), `${hostsSince(tK).join(', ')} | ${JSON.stringify(after)}`)
  }

  // ---------- everything the add-on tried to reach ----------
  const all = [...new Set(outside.map((o) => o.host.replace(/:443$/, '')))].sort()
  console.log('outside hosts tried (all refused):', all.join(', ') || '(none)')
  const ours = all.filter((h) => !/mozilla\.(com|net|org)$|firefox\.com$|mozaws\.net$|services\.mozilla|digicert|ocsp|detectportal/.test(h))
  const allowed = QUICK ? [] : ['api.polar.sh', 'buy.polar.sh', 'getstackboard.com', 'addons.mozilla.org']
  const extra = ours.filter((h) => !allowed.includes(h) && !/google\.|bing\.|duckduckgo\.|search/.test(h))
  check('no other host was contacted (no favicon service, no emoji CDN, no bookmarked site)', extra.length === 0, extra.join(', '))
  check('no page errors in any Stackboard page', errors.length === 0, errors.join('\n      '))
} catch (err) {
  failed++
  console.log(`ERROR ${err?.stack ?? err}`)
} finally {
  await browser.close().catch(() => {})
  pages.close()
  proxy.close()
  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
}
