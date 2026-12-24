// One tab race (0.9.16) at full speed in Firefox: node firefox-race.mjs <firefox.exe> <add-on dir> <work dir>
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const [FIREFOX, DIST, WORK] = process.argv.slice(2)
const GECKO = 'stackboard@getstackboard.com'
const UUID = '9b8a7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6e'
const nap = (ms) => new Promise((r) => setTimeout(r, ms))
let bad = 0
const ok = (name, pass, detail = '') => {
  if (!pass) bad++
  console.log(pass ? 'PASS' : 'FAIL', name, pass ? '' : detail)
}
const profile = path.join(WORK, 'profile-race')
fs.mkdirSync(profile, { recursive: true })
const server = http.createServer((q, r) => { r.setHeader('Content-Type', 'text/html'); r.end(`<title>tab ${q.url.slice(1)}</title>`) })
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}/`
const browser = await puppeteer.launch({
  browser: 'firefox', executablePath: FIREFOX, headless: true, userDataDir: profile, defaultViewport: null,
  env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
  extraPrefsFirefox: { 'extensions.webextensions.uuids': JSON.stringify({ [GECKO]: UUID }), 'browser.newtabpage.enabled': true, 'extensions.openPopupWithoutUserGesture.enabled': true },
})
try {
  await browser.installExtension(DIST)
  let board
  for (let i = 0; i < 80 && !board; i++) {
    for (const p of await browser.pages()) if ((await p.evaluate(() => location.href).catch(() => '')).startsWith(`moz-extension://${UUID}/newtab.html`)) board = p
    await nap(250)
  }
  const list = () => board.evaluate(async () => (await chrome.tabs.query({ currentWindow: true })).map((t) => ({ id: t.id, title: t.title, url: t.url, group: t.groupId, pinned: t.pinned })))
  const w = await board.evaluate(async (base) => {
    const w = (await chrome.windows.getCurrent()).id
    const make = (n, more = {}) => chrome.tabs.create({ url: base + n, active: false, ...more })
    await make('pinned', { pinned: true })
    const group = async (...names) => {
      const tabIds = []
      for (const n of names) tabIds.push((await make(n)).id)
      const groupId = await chrome.tabs.group({ tabIds })
      return { tabIds, groupId }
    }
    const first = await group('f1', 'f2')
    await chrome.tabGroups.move(first.groupId, { index: 1 })
    for (let i = 1; i <= 3; i++) await make(i)
    await group('g1', 'g2')
    await group('h1', 'h2')
    for (let i = 4; i <= 7; i++) await make(i)
    await group('e1')
    return w
  }, base)
  for (let i = 0; i < 40 && (await list()).filter((t) => /^tab /.test(t.title)).length < 15; i++) await nap(150)
  const before = await list()
  const t0 = Date.now()
  const running = board.evaluate((w) => chrome.runtime.sendMessage({ type: 'race', windowId: w }), w)
  await nap(6000)
  const box = (await list()).find((t) => /\/race\.html$/.test(t.url))
  ok('the commentary is open, pinned', box?.pinned === true)
  ok('nobody joins a group while racing', (await list()).filter((t) => t.group >= 0).length === before.filter((t) => t.group >= 0).length)
  const res = await running
  const after = await list()
  const gone = before.filter((t) => !after.some((a) => a.id === t.id))
  ok('one tab closed, the one that lost', gone.length === 1 && gone[0].title === res.closed && !gone[0].pinned, JSON.stringify([res, gone]))
  ok('everyone else back in place, groups and pins as they were', JSON.stringify(after.map((t) => [t.id, t.group, t.pinned])) === JSON.stringify(before.filter((t) => t.id !== gone[0]?.id).map((t) => [t.id, t.group, t.pinned])), JSON.stringify([before, after]))
  const saved = await board.evaluate(async () => {
    const [f] = (await chrome.bookmarks.search({ title: 'Lost the tab race' })).filter((b) => !b.url)
    return f && (await chrome.bookmarks.getChildren(f.id)).map((b) => b.title)
  })
  ok('the loser is saved', saved?.length === 1 && saved[0] === res.closed, JSON.stringify(saved))
  ok('it took about a quarter of a minute', Date.now() - t0 < 40000, `${Date.now() - t0} ms`)
  // R2-3: a tab pinned during the race, in a window that had none pinned, with groups to the right.
  const p = await board.evaluate(async (base) => {
    const win = await chrome.windows.create({ url: `${base}p0` })
    const ids = [win.tabs[0].id]
    for (let i = 1; i <= 7; i++) ids.push((await chrome.tabs.create({ windowId: win.id, url: `${base}p${i}`, active: false })).id)
    await chrome.tabs.group({ tabIds: [ids[5], ids[6]], createProperties: { windowId: win.id } })
    return { w: win.id, ids }
  }, base)
  await nap(1500)
  const pinned = board.evaluate((w) => chrome.runtime.sendMessage({ type: 'race', windowId: w, pace: 0.4 }), p.w)
  await nap(3500)
  await board.evaluate((t) => chrome.tabs.update(t, { pinned: true }), p.ids[2])
  const off = await pinned
  const now = await board.evaluate(async (w) => (await chrome.tabs.query({ windowId: w })).map((t) => t.id), p.w)
  const want = [p.ids[2], ...p.ids.filter((x) => x !== p.ids[2])]
  ok('with a tab pinned meanwhile, nothing closes and everyone still goes home', !off.closed && JSON.stringify(now) === JSON.stringify(want), JSON.stringify([off, want, now]))

  // R4-1 and R4-2: the race started from the real toolbar popup, in a window with far more tabs than fit
  // and the last one on screen. The popup has to go, and the runners have to be in view in the tab strip.
  const many = await board.evaluate(async (base) => {
    const win = await chrome.windows.create({ url: `${base}m0`, width: 1300, height: 700 })
    for (let i = 1; i <= 39; i++) await chrome.tabs.create({ windowId: win.id, url: `${base}m${i}`, active: i === 39 })
    await chrome.windows.update(win.id, { focused: true })
    return win.id
  }, base)
  await nap(2500)
  /** Runs code in the browser's own window (needs MOZ_REMOTE_ALLOW_SYSTEM_ACCESS). */
  const inChrome = async (code) => {
    const { result } = await browser.connection.send('browsingContext.getTree', { 'moz:scope': 'chrome' })
    // Firefox 140 lists only web pages here, so it can't look at its own tab strip.
    if (!result.contexts.some((c) => c.url.startsWith('chrome://'))) return null
    const out = []
    for (const c of result.contexts) {
      const r = await browser.connection.send('script.evaluate', { expression: `JSON.stringify((() => { ${code} })())`, target: { context: c.context }, awaitPromise: false }).catch((e) => ({ result: { result: { value: JSON.stringify(String(e)) } } }))
      out.push(JSON.parse(r.result.result?.value ?? 'null'))
    }
    return out.filter(Boolean)
  }
  await board.evaluate((w) => chrome.action.openPopup({ windowId: w }), many)
  const popup = (fn) => board.evaluate((fn) => { const v = chrome.extension.getViews({ type: 'popup' })[0]; return v ? (fn === 'click' ? (v.document.querySelector('[data-race]')?.click(), 'open') : v.document.querySelector('[data-race]')?.textContent ?? 'open') : 'closed' }, fn)
  for (let i = 0; i < 60 && !/Race 8/.test(await popup()); i++) await nap(100)
  ok('the toolbar popup offers the race', /Race 8/.test(await popup()), await popup())
  await popup('click')
  await nap(4500)
  ok('the popup is gone while they race', (await popup()) === 'closed', await popup())
  const strip = await inChrome(`
    if (typeof gBrowser === 'undefined' || gBrowser.tabs.length < 30) return null
    const box = gBrowser.tabContainer.arrowScrollbox.getBoundingClientRect()
    const from = gBrowser.tabs.findIndex((t) => !t.pinned)
    return { overflow: gBrowser.tabContainer.hasAttribute('overflow'), pinned: from, box: [box.left, box.right], runners: gBrowser.tabs.slice(from, from + 8).map((t) => { const r = t.getBoundingClientRect(); return [t.label, Math.round(r.left), Math.round(r.right)] }) }`)
  const seen = strip?.[0]
  if (!strip) console.log('SKIP the runners are in view: this Firefox cannot be asked where its tabs are')
  else ok('the runners are in view in a strip that scrolls', !!seen && seen.overflow && seen.pinned === 1 && seen.runners.every(([, l, r]) => l >= seen.box[0] - 2 && r <= seen.box[1] + 2), JSON.stringify(strip).slice(0, 700))
} catch (err) {
  bad++
  console.log('ERROR', err)
} finally {
  await browser.close().catch(() => {})
  server.close()
}
console.log(bad ? `${bad} FAILED` : 'ALL PASS')
process.exit(bad ? 1 : 0)
