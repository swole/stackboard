// Edge smoke test: the Edge Add-ons package (dist-edge) in the installed Microsoft Edge, headless, on a
// throwaway profile that can't sign in (puppeteer's default flags plus signin.allowed=false).
//   node edge-smoke.mjs <msedge.exe> <dist-edge> <work dir>
// The whole suite runs in Chrome (tests/e2e.mjs); this checks what differs: the words and the store texts.
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const [EDGE, DIST, WORK] = process.argv.slice(2)
if (!EDGE || !DIST || !WORK) throw new Error('usage: node edge-smoke.mjs <msedge.exe> <dist-edge> <work dir>')
const PROFILE = path.join(WORK, 'profile')
fs.rmSync(PROFILE, { recursive: true, force: true })
fs.mkdirSync(path.join(PROFILE, 'Default'), { recursive: true })
fs.writeFileSync(path.join(PROFILE, 'Default', 'Preferences'), JSON.stringify({ signin: { allowed: false, allowed_on_next_startup: false }, sync: { requested: false } }))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let passed = 0
let failed = 0
const check = (name, ok, detail = '') => {
  ok ? passed++ : failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `\n      ${String(detail).slice(0, 600)}`}`)
}
const pages = http.createServer((_req, res) => res.end('<!doctype html><title>Local page</title>'))
await new Promise((r) => pages.listen(0, '127.0.0.1', r))
const LOCAL = `http://127.0.0.1:${pages.address().port}`

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  userDataDir: PROFILE,
  ignoreDefaultArgs: ['--disable-extensions'],
  args: ['--no-first-run', '--no-default-browser-check', '--window-size=1400,900', `--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`],
})
const errors = []
const waitFor = async (fn, ms = 10000) => {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try {
      const v = await fn()
      if (v) return v
    } catch {}
    await sleep(150)
  }
  return null
}
const clickText = (page, sel, text) =>
  page.evaluate((sel, text) => {
    const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.trim().startsWith(text))
    el?.click()
    return !!el
  }, sel, text)
try {
  console.log(await browser.version(), await browser.userAgent())
  const sw = await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().endsWith('service-worker-loader.js'), { timeout: 15000 })
  const BASE = sw.url().replace('service-worker-loader.js', '')
  const open = async (ready) => {
    const p = await browser.newPage()
    p.on('pageerror', (e) => errors.push(e.message))
    await p.setViewport({ width: 1400, height: 900 })
    await p.goto(`${BASE}newtab.html`)
    await waitFor(() => p.evaluate(ready))
    await sleep(400)
    return p
  }
  const control = await open(() => !!document.querySelector('main'))
  const names = await control.evaluate(() => {
    const m = chrome.runtime.getManifest()
    return { name: m.name, description: m.description, signed: 'update_url' in m }
  })
  check('the store texts name no other browser', !/Chrome/.test(names.name + names.description), JSON.stringify(names))

  // An odd Pacific install date: the welcome screen, on an empty bar.
  await control.evaluate(async () => {
    for (const c of await chrome.bookmarks.getChildren('1')) await (c.url ? chrome.bookmarks.remove(c.id) : chrome.bookmarks.removeTree(c.id))
  })
  const play = (day) => control.evaluate((at) => chrome.runtime.sendMessage({ type: 'e2e-installed-at', at }), Date.UTC(2026, 11, day, 20))
  const odd = await play(21)
  const welcome = await open(() => !!document.querySelector('[data-welcome]'))
  const w = await welcome.evaluate(() => document.querySelector('main').innerText)
  await welcome.screenshot({ path: path.join(WORK, 'welcome.png') })
  check('welcome: ordinary Edge favorites, under Other favorites', odd?.arm === 'welcome' && w.includes('ordinary Edge favorites') && w.includes('Other favorites › Stackboard'), w)
  check('welcome: the pill gives Edge\'s question and its button', w.includes('If Edge asks whether this is the new tab you expected') && w.includes('Keep changes'), w)
  check('welcome: never says Chrome', !/Chrome/.test(w), w)

  await clickText(welcome, 'aside button', 'Settings')
  await waitFor(() => welcome.evaluate(() => !!document.querySelector('[role=dialog]')))
  const s = await welcome.evaluate(() => document.querySelector('[role=dialog]').innerText)
  check('settings: Copy from Edge favorites, edge://favorites', s.includes('Copy from Edge favorites') && s.includes('edge://favorites') && s.includes('Edge favorites under Other favorites'), s.slice(0, 600))
  check('settings: never says Chrome', !/Chrome|chrome:/.test(s), (s.match(/.{0,80}(Chrome|chrome:).{0,80}/) ?? [])[0])

  // An even date: the reveal, made from the Favorites bar.
  await control.evaluate(async (LOCAL) => {
    for (const f of ['Work', 'Home', 'Travel']) {
      const folder = await chrome.bookmarks.create({ parentId: '1', title: f })
      for (let i = 1; i <= 4; i++) await chrome.bookmarks.create({ parentId: folder.id, title: `${f} ${i}`, url: `${LOCAL}/${f}${i}` })
    }
  }, LOCAL)
  const even = await play(22)
  const rev = await open(() => !!document.querySelector('[data-reveal]'))
  await sleep(900)
  await rev.screenshot({ path: path.join(WORK, 'reveal.png') })
  const r = await rev.evaluate(() => document.querySelector('[data-reveal]')?.innerText ?? '')
  check('reveal: made from the favorites bar, saved as Edge favorites', even?.arm === 'reveal' && r.includes('Made from your favorites bar') && r.includes('ordinary Edge favorites'), r.slice(0, 600))
  check('reveal: Edge\'s question, never Chrome', r.includes('If Edge asks') && r.includes('Keep changes') && !/Chrome/.test(r), r.slice(0, 600))
  await clickText(rev, '[data-reveal] button', 'Use this board')
  const kept = await waitFor(() => control.evaluate(async () => {
    const [root] = (await chrome.bookmarks.getChildren('2')).filter((n) => n.title === 'Stackboard' && !n.url)
    const [sub] = await chrome.bookmarks.getSubTree(root.id)
    const stacks = (sub.children[0]?.children ?? []).map((x) => x.title)
    return ['Work', 'Home', 'Travel'].every((f) => stacks.some((t) => t.endsWith(f))) ? stacks : null
  }), 15000)
  check('Use this board writes it under Other favorites', !!kept, String(kept))

  // 0.9.16: to-do items drag, and Edge's own pages save and open.
  {
    const list = await control.evaluate(async () => {
      const { stackableRootId } = await chrome.storage.local.get('stackableRootId')
      const space = await chrome.bookmarks.create({ parentId: stackableRootId, title: '\u{1F9EA} Drag list' })
      const stack = await chrome.bookmarks.create({ parentId: space.id, title: 'Errands' })
      await chrome.bookmarks.create({ parentId: stack.id, title: 'Stackboard to-do list', url: 'https://getstackboard.com/todo#smokedrag0916xx' })
      await chrome.storage.sync.set({ 'todo:smokedrag0916xx': { v: 1, items: ['Alpha', 'Bravo', 'Charlie'].map((text, i) => ({ id: `s${i}`, text, done: false, at: 1 })) } })
      return space.id
    })
    const board = await open(() => [...document.querySelectorAll('aside button')].some((b) => b.textContent.includes('Drag list')))
    await clickText(board, 'aside button', '\u{1F9EA}')
    await waitFor(() => board.evaluate(() => document.querySelectorAll('[data-todo-item]').length === 3))
    await sleep(300)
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
    await board.screenshot({ path: path.join(WORK, 'todo-drag.png') })
    const own = await control.evaluate(async (space) => {
      const stack = await chrome.bookmarks.create({ parentId: space, title: 'Edge pages' })
      await chrome.bookmarks.create({ parentId: stack.id, title: 'Version page', url: 'edge://version/' })
      return stack.id
    }, list)
    await waitFor(() => board.evaluate(() => !!document.querySelector('a[href^="edge://version"], a[href^="chrome://version"]')))
    await board.evaluate(() => document.querySelector('a[href^="edge://version"], a[href^="chrome://version"]').click())
    const went = await waitFor(() => control.evaluate(async () => (await chrome.tabs.query({})).map((t) => t.url).find((u) => /^(edge|chrome):\/\/version/.test(u ?? ''))), 5000)
    check('an edge:// link on the board opens', !!own && !!went, String(went))
  }
  check('no page errors', errors.length === 0, errors.join(' | '))
} catch (err) {
  failed++
  console.log(`ERROR ${err?.stack ?? err}`)
} finally {
  await browser.close().catch(() => {})
  pages.close()
  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
}
