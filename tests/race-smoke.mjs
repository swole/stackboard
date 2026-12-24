// The tab race (0.9.16) with real tabs in Chrome for Testing, played fast. Needs puppeteer-core beside it
// (the kit's harness folder): STACKABLE_TEST_CHROME=<chrome.exe> STACKABLE_DIST=<dist> node race-smoke.mjs
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const { STACKABLE_TEST_CHROME: CHROME, STACKABLE_DIST: DIST, RACE_SHOT: SHOT } = process.env
const nap = (ms) => new Promise((r) => setTimeout(r, ms))
let bad = 0
const ok = (name, pass, detail = '') => {
  if (!pass) bad++
  console.log(pass ? 'PASS' : 'FAIL', name, pass ? '' : detail)
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const server = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(`<title>${q.url.startsWith('/long') ? decodeURIComponent(q.url.slice(7)) : `tab ${q.url.slice(1)}`}</title><button>edit</button><script>if (location.pathname.startsWith('/unsaved')) onbeforeunload = (e) => e.preventDefault()</script>`) }).listen(0, '127.0.0.1')
await new Promise((r) => server.once('listening', r))
const base = `http://127.0.0.1:${server.address().port}/`
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'race-smoke-'))
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: profile, ignoreDefaultArgs: ['--disable-extensions'], args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`, '--no-first-run'] })
try {
  const target = await browser.waitForTarget((t) => t.type() === 'service_worker', { timeout: 30000 })
  const id = new URL(target.url()).host
  const board = await browser.newPage()
  await board.goto(`chrome-extension://${id}/newtab.html`)
  const call = (fn, ...args) => board.evaluate(fn, ...args)
  const list = (w) => call(async (w) => (await chrome.tabs.query({ windowId: w })).map((t) => ({ id: t.id, title: t.title, url: t.url, group: t.groupId, pinned: t.pinned, active: t.active })), w)
  const ids = (tabs) => tabs.map((t) => t.id)
  const race = (w, more = {}) => call((m) => chrome.runtime.sendMessage(m), { type: 'race', windowId: w, pace: 0.04, ...more })
  const raceTab = async (w) => (await list(w)).find((t) => /\/race\.html$/.test(t.url))
  const stack = () => call(async () => {
    const found = (await chrome.bookmarks.search({ title: 'Lost the tab race' })).filter((b) => !b.url)
    const inside = await Promise.all(found.map((f) => chrome.bookmarks.getChildren(f.id)))
    const space = found[0] && (await chrome.bookmarks.get(found[0].parentId))[0].title
    return { stacks: found.length, space, links: inside.flat().map((b) => b.title) }
  })
  /** A window laid out from words: p = pinned, g/h = in a group, s = a browser page, o = ordinary, a = ordinary and active. */
  const open = async (layout) => {
    const w = await call(async (base, layout) => {
      const win = await chrome.windows.create({ url: 'about:blank', focused: false })
      const groups = {}
      let n = 0
      let active
      for (const c of layout) {
        const t = await chrome.tabs.create({ windowId: win.id, active: false, pinned: c === 'p', url: c === 's' ? 'chrome://version/' : `${base}${win.id}-${++n}` })
        if (c === 'g' || c === 'h') {
          const g = await chrome.tabs.group(groups[c] ? { tabIds: [t.id], groupId: groups[c] } : { tabIds: [t.id], createProperties: { windowId: win.id } })
          groups[c] = g
        }
        if (c === 'a') active = t.id
      }
      await chrome.tabs.remove(win.tabs[0].id)
      if (active) await chrome.tabs.update(active, { active: true })
      return win.id
    }, base, layout)
    for (let i = 0; i < 40 && (await list(w)).some((t) => t.url === '' || /^127/.test(t.title)); i++) await nap(100)
    return w
  }

  // RACE_PART=a, b or c runs a third of it, so three browsers can share the work.
  const PART = process.env.RACE_PART ?? 'abc'
  // 1. Mixed windows, several races each: only the loser goes, everyone else ends where they were.
  if (PART.includes('a')) {
  for (const layout of ['pgghoosoaohhoo', 'ggooogooo', 'pphhooohhoooooooooo', 'aoo']) {
    const w = await open([...layout])
    for (let round = 0; round < 3; round++) {
      const before = await list(w)
      const res = await race(w, { seed: 1000 * round + layout.length })
      const after = await list(w)
      const gone = before.filter((t) => !after.some((a) => a.id === t.id))
      if (res?.ran === false) {
        ok(`${layout} ${round}: too few left, nothing touched`, same(before, after))
        continue
      }
      ok(`${layout} ${round}: one tab closed, the one that lost`, gone.length === 1 && gone[0].title === res.closed, JSON.stringify([res, gone]))
      ok(`${layout} ${round}: it was an ordinary one`, gone.length === 1 && !gone[0].pinned && gone[0].group === -1 && gone[0].url.startsWith('http'))
      ok(`${layout} ${round}: everyone else back in place, groups and pins as they were`, same(after.map((t) => [t.id, t.group, t.pinned]), before.filter((t) => t.id !== gone[0]?.id).map((t) => [t.id, t.group, t.pinned])), JSON.stringify([ids(before), ids(after)]))
      const was = before.find((t) => t.active)
      if (was && was.id !== gone[0]?.id) ok(`${layout} ${round}: the same tab is on screen`, after.find((t) => t.active)?.id === was.id)
    }
  }
  const saved = await stack()
  ok('losers are saved in one stack in the Stash space', saved.stacks === 1 && /Stash/.test(saved.space) && saved.links.length >= 8 && saved.links.every((t) => /^tab /.test(t)), JSON.stringify(saved))

  // 2. Closing the commentary calls the race off.
  {
    const w = await open([...'poooago'])
    const before = await list(w)
    const running = race(w, { pace: 0.5 })
    let box
    for (let i = 0; i < 100 && !box; i++) { await nap(50); box = await raceTab(w) }
    const twice = await race(w)
    ok('one race at a time', twice?.ran === false, JSON.stringify(twice))
    await nap(1800)
    if (SHOT) await (await (await browser.waitForTarget((t) => t.url().endsWith('/race.html'))).page()).screenshot({ path: SHOT }).catch(() => {})
    const moved = await list(w)
    ok('the tabs really move', !same(ids(moved).filter((x) => x !== box.id), ids(before)))
    await call((t) => chrome.tabs.remove(t), box.id)
    const res = await running
    ok('closing the commentary closes nothing else and puts everyone back', res?.ran === true && !res.closed && same(ids(await list(w)), ids(before)), JSON.stringify([res, ids(before), ids(await list(w))]))
    ok('nothing was saved for it', same(await stack(), saved))

    // 3. A runner closed by hand in the middle: no result, nothing else closed.
    const again = race(w, { pace: 0.5 })
    await nap(2500)
    const victim = before.filter((t) => !t.pinned && t.group === -1)[1]
    await call((t) => chrome.tabs.remove(t), victim.id)
    const off = await again
    const left = ids(before).filter((x) => x !== victim.id)
    ok('a runner closed by hand stops the race, nobody else is closed', !off?.error && !off.closed && same(ids(await list(w)), left), JSON.stringify([off, left, ids(await list(w))]))
    ok('the commentary is gone', !(await raceTab(w)))
  }
  }

  // 3b. What people do during a race (review R1-2 to R1-8).
  if (PART.includes('b')) {
    const start = async (w, more = {}) => {
      const running = race(w, { pace: 0.5, ...more })
      for (let i = 0; i < 400 && !(await raceTab(w)); i++) await nap(50)
      await nap(1500)
      return { running }
    }
    // R1-3: a tab picked during the race stays on screen.
    let w = await open([...'aoooggs'])
    let before = await list(w)
    let on = await start(w)
    const picked = before.find((t) => t.url === 'chrome://version/').id
    await call((t) => chrome.tabs.update(t, { active: true }), picked)
    let res = await on.running
    ok('the tab someone switched to stays on screen', (await list(w)).find((t) => t.active)?.id === picked && !!res.closed, JSON.stringify(res))

    // R2-1: also when it's the one that loses. The same seed in the same layout has the same loser.
    w = await open([...'aoo'])
    before = await list(w)
    const lost = (await race(w, { seed: 4242 })).closed
    const nth = before.findIndex((t) => t.title === lost)
    w = await open([...'aoo'])
    before = await list(w)
    on = await start(w, { seed: 4242 })
    await call((t) => chrome.tabs.update(t, { active: true }), before[nth].id)
    res = await on.running
    ok('a loser someone is working in stays open, and on screen', nth >= 0 && !res.closed && same(ids(await list(w)), ids(before)) && (await list(w)).find((t) => t.active)?.id === before[nth].id, JSON.stringify([nth, res]))

    // R1-4: a runner dragged to another window, or put in a group, ends the race; nothing closes, nothing else moves house.
    for (const how of ['another window', 'a group', 'the pinned tabs']) {
      w = await open([...'aoooogg'])
      before = await list(w)
      on = await start(w)
      const mover = before[2].id
      const away = await call(async (how, id) => {
        for (let i = 0; i < 20; i++) {
          try {
            if (how === 'another window') return (await chrome.windows.create({ tabId: id, focused: false })).id
            if (how === 'a group') return await chrome.tabs.group({ tabIds: [id] })
            return void (await chrome.tabs.update(id, { pinned: true }))
          } catch { await new Promise((r) => setTimeout(r, 50)) }
        }
      }, how, mover)
      res = await on.running
      const all = await call(async () => (await chrome.tabs.query({})).map((t) => ({ id: t.id, windowId: t.windowId, group: t.groupId, pinned: t.pinned })))
      const it = all.find((t) => t.id === mover)
      ok(`a runner moved to ${how} ends the race with nothing closed`, !res.error && !res.closed && before.every((t) => all.some((a) => a.id === t.id)), JSON.stringify(res))
      ok(`it stays in ${how}, and the others go back`, (how === 'another window' ? it.windowId === away : how === 'a group' ? it.group === away : it.pinned) && same(ids(await list(w)).filter((x) => x !== mover), ids(before).filter((x) => x !== mover)), JSON.stringify([it, away, ids(before), ids(await list(w))]))
    }

    // R1-5: a tab opened on the left during the race.
    w = await open([...'aoggoggo'])
    before = await list(w)
    on = await start(w)
    const extra = await call((w) => chrome.tabs.create({ windowId: w, index: 0, active: false, url: 'chrome://version/' }).then((t) => t.id), w)
    res = await on.running
    const now = await list(w)
    ok('with a tab opened meanwhile, everyone still goes back beside their old neighbour', same(now.filter((t) => t.id !== extra).map((t) => [t.id, t.group]), before.filter((t) => t.title !== res.closed).map((t) => [t.id, t.group])), JSON.stringify([before.map((t) => [t.id, t.group]), now.map((t) => [t.id, t.group]), extra]))

    // R1-8: a page opened in the commentary's own tab is not thrown away.
    w = await open([...'aooo'])
    on = await start(w)
    const box = await raceTab(w)
    await call((t, u) => chrome.tabs.update(t, { url: u }), box.id, `${base}opened-in-it`)
    res = await on.running
    await nap(300)
    ok('a page opened in the commentary tab stays, and the race is off', !res.closed && (await list(w)).some((t) => t.id === box.id && t.active && !t.pinned && /opened-in-it/.test(t.url)), JSON.stringify([res, await list(w)]))

    // R1-6: the stop button.
    w = await open([...'aoooo'])
    before = await list(w)
    on = await start(w)
    const page = await (await browser.waitForTarget((t) => t.url().endsWith('/race.html'))).page()
    await page.evaluate(() => document.getElementById('stop').click())
    res = await on.running
    ok('the stop button calls it off', !res.closed && same(ids(await list(w)), ids(before)), JSON.stringify(res))

    // R2-2: closing the commentary at "came last" ends it at once, and the tab picked next stays on screen.
    w = await open([...'aoooos'])
    before = await list(w)
    on = await start(w)
    const over = await (await browser.waitForTarget((t) => t.url().endsWith('/race.html'))).page()
    await over.waitForFunction(() => document.body.className === 'over', { timeout: 20000 })
    await call((t) => chrome.tabs.remove(t), (await raceTab(w)).id)
    await nap(250)
    const next = before.find((t) => t.url === 'chrome://version/').id
    const back = (await list(w)).find((t) => t.active)?.id === before[0].id
    await call((t) => chrome.tabs.update(t, { active: true }), next)
    res = await on.running
    await nap(1500)
    ok('closing the commentary at the end closes nothing and goes back to the first tab at once', back && !res.closed && same(ids(await list(w)), ids(before)), JSON.stringify([back, res]))
    ok('and the tab picked after that stays on screen', (await list(w)).find((t) => t.active)?.id === next)

    // R3-2: with long titles, everything stays in view in ordinary laptop windows; in tiny ones, the button does.
    {
      const names = ['How to choose a mattress for a bad back', 'The 25 best things to do in Lisbon', 'Sourdough starter: everything you need', 'Is this mole normal? When to see a doctor', 'Quarterly tax form instructions 2026']
      w = await call(async (base, names) => {
        const win = await chrome.windows.create({ url: `${base}long-0${encodeURIComponent(names[0])}`, focused: false })
        for (const [i, n] of names.slice(1).entries()) await chrome.tabs.create({ windowId: win.id, active: false, url: `${base}long-${i + 1}${encodeURIComponent(n)}` })
        return win.id
      }, base, names)
      for (let i = 0; i < 60 && (await list(w)).some((t) => !names.includes(t.title)); i++) await nap(100)
      on = await start(w, { pace: 1 })
      const page = await (await browser.waitForTarget((t) => t.url().endsWith('/race.html'))).page()
      const seen = []
      for (const [width, height] of [[1366, 633], [1280, 577], [1536, 730], [1920, 940], [900, 500], [526, 372], [500, 260]]) {
        await page.setViewport({ width, height })
        for (let i = 0; i < 4; i++) {
          await nap(260)
          seen.push(await page.evaluate((width) => {
            const main = document.getElementById('say')
            const box = document.getElementById('stop').getBoundingClientRect()
            const inView = box.top >= 0 && box.bottom <= innerHeight && box.right <= innerWidth && document.getElementById('who').getBoundingClientRect().bottom <= innerHeight
            return { width, inView, whole: main.scrollHeight <= main.clientHeight + 1, says: main.textContent }
          }, width))
        }
      }
      ok('the button and last place stay in view at every size', seen.every((x) => x.inView), JSON.stringify(seen.filter((x) => !x.inView).map((x) => [x.width, x.says])))
      ok('the commentary fits in ordinary windows', seen.filter((x) => x.width >= 900).every((x) => x.whole), JSON.stringify(seen.filter((x) => x.width >= 900 && !x.whole).map((x) => [x.width, x.says])))
      if (SHOT) { await page.setViewport({ width: 1366, height: 633 }); await nap(400); await page.screenshot({ path: SHOT.replace('.png', '-long.png') }) }
      await page.evaluate(() => document.getElementById('stop').click())
      await on.running
    }

    // R1-2: the loser has unsaved work and the person stays on it.
    w = await open([...'aoo'])
    before = await list(w)
    for (const t of before) await call((t, u) => chrome.tabs.update(t, { url: u }), t.id, `${base}unsaved-${t.id}`)
    await nap(900)
    for (const target of browser.targets().filter((t) => /\/unsaved-/.test(t.url()))) {
      const p = await target.page()
      p.on('dialog', (d) => d.dismiss().catch(() => {}))
      await p.evaluate(() => document.querySelector('button').click()) // a page may only ask once someone has used it
    }
    const t0 = Date.now()
    res = await Promise.race([race(w), nap(20000).then(() => 'stuck')])
    ok('a loser with unsaved work stays open and the race still ends', res !== 'stuck' && !res.closed && same(ids(await list(w)), ids(before)), JSON.stringify([res, Date.now() - t0]))
    ok('the next race can start', (await Promise.race([race(await open([...'aooo'])), nap(9000).then(() => 'stuck')]))?.closed?.startsWith('tab '))
  }

  // 4. Too few, and an orphaned commentary page.
  if (PART.includes('a')) {
    const w = await open([...'poos'])
    const before = await list(w)
    ok('two ordinary tabs are no race', (await race(w))?.ran === false && same(before, await list(w)))
    const alone = await call((w) => chrome.tabs.create({ windowId: w, url: chrome.runtime.getURL('race.html') }).then((t) => t.id), w)
    // R3-1: Ctrl+Shift+T after a race brings this page back. If it closed itself, it would be the first to come
    // back every time, and nothing closed before it could be reopened.
    for (let i = 0; i < 80 && (await list(w)).find((t) => t.id === alone)?.url === ''; i++) await nap(50)
    await nap(700)
    const kept = (await list(w)).find((t) => t.id === alone)
    const says = kept && (await (await (await browser.waitForTarget((t) => t.url().endsWith('/race.html'))).page()).evaluate(() => [document.getElementById('say').textContent, document.getElementById('who').textContent, document.getElementById('stop').hidden]))
    ok('a race page reopened later stays, and says where the losers are', !!kept && !kept.pinned && same(says, ['that race is over', 'Lost the tab race', true]), JSON.stringify([kept, says]))
    await call((t) => chrome.tabs.remove(t), alone)
  }

  // 5. The popup's button, at full speed, in this window.
  if (PART.includes('c')) {
    const popup = await browser.newPage()
    await popup.goto(`chrome-extension://${id}/popup.html`)
    const w = (await popup.evaluate(() => chrome.windows.getCurrent())).id
    for (const t of (await list(w)).filter((t) => t.url.startsWith('http'))) await call((t) => chrome.tabs.remove(t), t.id)
    await popup.reload()
    await nap(800)
    ok('the popup offers no race with too few tabs', !(await popup.$('[data-race]')))
    for (let i = 0; i < 4; i++) await call((u, w) => chrome.tabs.create({ url: u, windowId: w, active: false }), `${base}popup-${i}`, w)
    await nap(700)
    await popup.reload()
    const button = await popup.waitForSelector('[data-race]', { timeout: 8000 })
    ok('the popup says how many race', /Race 4 tabs: last place gets saved and closed/.test(await button.evaluate((b) => b.textContent)))
    if (SHOT) { await popup.setViewport({ width: 380, height: 640 }); await popup.screenshot({ path: SHOT.replace('.png', '-popup.png') }) }
    const before = await list(w)
    const t0 = Date.now()
    await button.evaluate((b) => b.click())
    await nap(4000)
    for (let i = 0; i < 300 && (await raceTab(w)); i++) await nap(100)
    await nap(600)
    const secs = (Date.now() - t0) / 1000
    const after = await list(w)
    // This popup is open as a tab here, so its own closing counts too.
    ok('the button closes the popup and runs a whole race', popup.isClosed() && before.length - after.length === 2 && secs > 12 && secs < 40, `${before.length} to ${after.length} in ${secs}s`)
  }
} catch (err) {
  bad++
  console.log('ERROR', err)
} finally {
  await browser.close().catch(() => {})
  server.close()
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 })
}
console.log(bad ? `${bad} FAILED` : 'ALL PASS')
process.exit(bad ? 1 : 0)
