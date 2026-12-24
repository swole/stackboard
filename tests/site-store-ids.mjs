// The four site pages that talk to Stackboard, against each store's id: share page (/s), invite page
// (/r/<code>), after-purchase page (/pro/thanks) and the creator hand-off in assets/ref.js.
// The site runs on its real origin from the site folder, in Chrome for Testing, with a stand-in for
// chrome.runtime that answers only for the ids each case says are installed (no extension is loaded:
// what is under test is which id the page talks to). The e2e suite covers the pages against the real
// extension through window.__STACKBOARD_EXT_ID, which this file leaves alone except in the last case.
//   STACKABLE_TEST_CHROME=<chrome.exe> STACKABLE_SITE=<site folder> node site-store-ids.mjs
import fs from 'node:fs'
import path from 'node:path'
import { deflateRawSync } from 'node:zlib'
import puppeteer from 'puppeteer-core'

const CHROME = 'bgcedhchngcopaefchpkbhioagknnpma'
const EDGE = 'icenelakibdllofkjdanpogkiddhkmdp'
const SITE = path.resolve(process.env.STACKABLE_SITE)
const ORIGIN = 'https://getstackboard.com'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }

let failed = 0
const check = (name, ok, got) => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  site ids: ${name}${ok ? '' : `  got ${JSON.stringify(got)}`}`)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const until = async (page, fn, ms = 8000) => {
  for (let t = 0; t < ms; t += 100) {
    if (await page.evaluate(fn).catch(() => false)) return true
    await sleep(100)
  }
  return false
}

const browser = await puppeteer.launch({ executablePath: process.env.STACKABLE_TEST_CHROME, headless: true, args: ['--no-first-run'] })

/** Opens a page with `installed` ids answering. `refuse` ids are there and answer { ok: false }. */
async function open(url, installed, { refuse = [], override, creator, slow = 5 } = {}) {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  await page.evaluateOnNewDocument((o) => {
    if (o.override) window.__STACKBOARD_EXT_ID = o.override
    if (o.creator) localStorage.setItem('sbCreator', JSON.stringify({ code: 'test-maker', name: 'Test Maker', at: Date.now() }))
    window.__sent = []
    const runtime = {
      lastError: undefined,
      sendMessage(id, message, cb) {
        window.__sent.push({ id, type: message.type })
        setTimeout(() => {
          const here = o.installed.includes(id)
          runtime.lastError = here ? undefined : { message: 'Could not establish connection. Receiving end does not exist.' }
          if (!here) cb(undefined)
          else if (o.refuse.includes(id)) cb({ ok: false })
          else cb(message.type === 'ref-code' ? { ok: true, result: 'joined' } : { ok: true, opened: 2 })
          runtime.lastError = undefined
        }, o.slow)
      },
    }
    // Chrome gives a page chrome.runtime only when an installed extension lists the site.
    const value = o.installed.length ? { runtime } : {}
    Object.defineProperty(window, 'chrome', { value, configurable: true, writable: true })
  }, { installed, refuse, override, creator, slow })
  await page.setRequestInterception(true)
  page.on('request', (req) => {
    const u = new URL(req.url())
    if (u.origin === 'https://api.polar.sh') {
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: CORS })
      const items = u.pathname.includes('/license-keys/') ? [{ benefit_id: 'f204b661-dc9b-4ce5-91f5-7cc6559d1617', status: 'granted', key: 'TEST-KEY', created_at: '2026-12-23' }] : []
      return req.respond({ status: 200, headers: CORS, contentType: 'application/json', body: JSON.stringify({ items }) })
    }
    if (u.origin !== ORIGIN) return req.respond({ status: 404, body: '' })
    if (u.pathname === '/api/ref') return req.respond({ status: 200, contentType: 'application/json', body: '{"valid":true}' })
    const rel = /^\/r\/[^/]+$/.test(u.pathname) ? 'r/index.html' : decodeURIComponent(u.pathname.slice(1))
    let full = path.resolve(SITE, rel)
    if (full.startsWith(SITE) && fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, 'index.html')
    if (!full.startsWith(SITE) || !fs.existsSync(full)) return req.respond({ status: 404, body: '' })
    req.respond({ status: 200, contentType: TYPES[path.extname(full)] ?? 'application/octet-stream', body: fs.readFileSync(full) })
  })
  await page.goto(ORIGIN + url, { waitUntil: 'load' })
  return page
}
const sent = (page, type) => page.evaluate((t) => window.__sent.filter((m) => m.type === t).map((m) => m.id), type)

const CASES = [
  ['only the Chrome store copy', [CHROME], CHROME],
  ['only the Edge store copy', [EDGE], EDGE],
  ['both copies', [CHROME, EDGE], CHROME],
]
// A share link's hash: base64url of deflate-raw JSON (src/lib/sharePlan.ts).
const shared = deflateRawSync(JSON.stringify({ v: 1, t: 'Reading', l: [['One', 'https://example.com/1'], ['Two', 'https://example.com/2']] })).toString('base64url')

for (const [name, installed, wanted] of CASES) {
  // Share page: Add shows, and both buttons go to the copy that answered.
  let p = await open('/s#' + shared, installed)
  const shows = await until(p, () => document.getElementById('add').hidden === false && document.getElementById('get').hidden === true)
  await p.evaluate(() => document.getElementById('add').click())
  await until(p, () => /opened a new tab/.test(document.getElementById('status').textContent))
  await p.evaluate(() => document.getElementById('open').click())
  await until(p, () => /^Opened/.test(document.getElementById('status').textContent))
  let got = { shows, add: await sent(p, 'add'), open: await sent(p, 'open'), errors: p.errors }
  check(`share page, ${name}`, shows && String(got.add) === wanted && String(got.open) === wanted && !p.errors.length, got)
  await p.close()

  // Invite page: the code goes to the copy that answered, once.
  p = await open('/r/abcd1234#n=Sam', installed)
  await until(p, () => document.getElementById('result').dataset.result === 'joined')
  got = { result: await p.evaluate(() => document.getElementById('result').dataset.result), codes: await sent(p, 'ref-code'), errors: p.errors }
  check(`invite page, ${name}`, got.result === 'joined' && String(got.codes) === wanted && !p.errors.length, got)
  await p.close()

  // After a purchase: every copy here gets the key (each keeps its own, and only one of them owns the new tab).
  p = await open('/pro/thanks?customer_session_token=t', installed)
  await until(p, () => document.getElementById('handoff')?.classList.contains('on'))
  got = { on: await p.evaluate(() => document.getElementById('handoff').classList.contains('on')), keys: await sent(p, 'pro-key'), errors: p.errors }
  check(`after-purchase page, ${name}`, got.on && installed.every((id) => got.keys.filter((k) => k === id).length === 1) && !p.errors.length, got)
  await p.close()

  // A creator's code: handed over, and remembered as sent.
  p = await open('/privacy', installed, { creator: true })
  const has = await p.evaluate(() => !!document.querySelector('script[src*="assets/ref.js"]'))
  if (!has) await p.addScriptTag({ url: ORIGIN + '/assets/ref.js' })
  await until(p, () => localStorage.getItem('sbCreatorSent') === 'test-maker')
  got = { kept: await p.evaluate(() => localStorage.getItem('sbCreatorSent')), codes: await sent(p, 'creator'), errors: p.errors }
  check(`creator hand-off, ${name}`, got.kept === 'test-maker' && got.codes.at(-1) === wanted && !p.errors.length, got)
  await p.close()
}

// Nothing installed, but another extension lists the site (chrome.runtime exists): the pages say so.
{
  const other = ['aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa']
  let p = await open('/s#' + shared, other)
  await until(p, () => window.__sent.length === 2)
  await sleep(200)
  let got = await p.evaluate(() => ({ add: document.getElementById('add').hidden, get: document.getElementById('get').hidden, ids: window.__sent.map((m) => m.id) }))
  check('share page, no copy: the store button stays', got.add && !got.get && String(got.ids) === `${CHROME},${EDGE}`, got)
  await p.close()

  p = await open('/r/abcd1234#n=Sam', other)
  await until(p, () => window.__sent.length >= 2)
  await sleep(200)
  got = await p.evaluate(() => ({ get: !document.getElementById('get').classList.contains('hidden'), codes: window.__sent.filter((m) => m.type === 'ref-code').length }))
  check('invite page, no copy: the store button stays and the code waits', got.get && got.codes === 0, got)
  await p.close()

  // The usual case with nothing installed: Chrome gives the page no chrome.runtime at all.
  p = await open('/s#' + shared, [])
  await until(p, () => document.querySelectorAll('#links li').length === 2)
  await sleep(200)
  got = await p.evaluate(() => ({ add: document.getElementById('add').hidden, get: document.getElementById('get').hidden, sent: window.__sent.length }))
  check('share page, no chrome.runtime: the store button stays', got.add && !got.get && got.sent === 0 && !p.errors.length, { ...got, errors: p.errors })
  await p.close()

  p = await open('/pro/thanks?customer_session_token=t', other)
  await until(p, () => /Copy the key/.test(document.getElementById('handoff')?.textContent ?? ''))
  got = await p.evaluate(() => ({ text: document.getElementById('handoff').textContent, on: document.getElementById('handoff').classList.contains('on') }))
  check('after-purchase page, no copy: the key is there to copy', /Copy the key/.test(got.text) && !got.on, got)
  await p.close()

  p = await open('/privacy', other, { creator: true })
  if (!(await p.evaluate(() => !!document.querySelector('script[src*="assets/ref.js"]')))) await p.addScriptTag({ url: ORIGIN + '/assets/ref.js' })
  await sleep(500)
  got = await p.evaluate(() => localStorage.getItem('sbCreatorSent'))
  check('creator hand-off, no copy: not marked as sent', got === null, got)
  await p.close()
}

// The Chrome copy refuses a key and the Edge copy takes it.
{
  const p = await open('/pro/thanks?customer_session_token=t', [CHROME, EDGE], { refuse: [CHROME] })
  await until(p, () => document.getElementById('handoff')?.classList.contains('on'))
  const got = await sent(p, 'pro-key')
  check('after-purchase page, first copy refuses: the second gets the key', got.includes(EDGE), got)
  await p.close()
}

// The address changes to a broken link while the pings are still out: Add stays hidden.
{
  const p = await open('/s#' + shared, [EDGE], { slow: 400 })
  await until(p, () => window.__sent.length >= 1)
  await p.evaluate(() => { location.hash = 'not-a-stack' })
  await sleep(1500)
  const got = await p.evaluate(() => ({ title: document.getElementById('title').textContent, add: document.getElementById('add').hidden }))
  check('share page, a broken link during the pings: Add stays hidden', got.title === "This link doesn't hold a stack" && got.add, got)
  await p.close()
}

// The e2e suite's own id wins over both stores.
{
  const own = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
  const p = await open('/s#' + shared, [own, CHROME], { override: own })
  await until(p, () => document.getElementById('add').hidden === false)
  const got = await p.evaluate(() => window.__sent.map((m) => m.id))
  check('a test id set by the page is the only one asked', String(got) === own, got)
  await p.close()
}

await browser.close()
console.log(failed ? `${failed} failed` : 'site ids: all passed')
process.exit(failed ? 1 : 0)
