import { afterNeighbour, isLoose, pickRunners, planRace, raceSeed, raceable, RACE_STACK_TITLE } from './racePlan'
import { RACE_PORT, type RaceSay, type Runner } from './raceTalk'
import { stashSpaceId } from './stash'

// Runs a tab race (racePlan.ts) with the window's real tabs, from the background worker. race.html
// opens as a pinned tab and says what's going on; closing it, or its stop button, calls the race off.
// The strip is read again before every step, because people go on using their tabs meanwhile: a runner
// that was closed, pinned, grouped or taken to another window ends the race with nothing closed. The
// loser is saved before it closes, and everyone still here goes back beside their old neighbour.

export interface RaceResult {
  ran: boolean
  /** Another race is still going. */
  busy?: boolean
  /** The title of the tab that was saved and closed; none when the race was called off. */
  closed?: string
}

type Tab = chrome.tabs.Tab
const nap = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
/** How long someone gets to answer "Leave site?" before the race ends without them. */
const LEAVE_MS = 8000

/** Chrome refuses while someone is dragging a tab ("Tabs cannot be edited right now"): try again shortly. */
async function patiently<T>(act: () => Promise<T>, forMs = 2000): Promise<T> {
  for (let waited = 0; ; waited += 250) {
    try {
      return await act()
    } catch (err) {
      if (waited >= forMs || !/edited right now|dragging/i.test(String(err))) throw err
      await nap(250)
    }
  }
}

async function move(id: number, index: number): Promise<void> {
  const moved = [await patiently(() => chrome.tabs.move(id, { index }))].flat()[0]
  // Firefox puts a tab that lands beside a group into it; a runner never was in one.
  if ((moved?.groupId ?? -1) >= 0) await patiently(() => chrome.tabs.ungroup(id))
}

interface Box {
  tabId: number
  say: (s: RaceSay) => void
  /** True once the person closed the commentary or stopped the race. */
  gone: () => boolean
  /** Settles at that moment. */
  hungUp: Promise<void>
}

async function openBox(windowId: number): Promise<Box> {
  let port: chrome.runtime.Port | null = null
  let tabId = -1
  let closed = false
  const waiting: chrome.runtime.Port[] = []
  let ready: () => void = () => {}
  const connected = new Promise<void>((done) => (ready = done))
  let hangUp: () => void = () => {}
  const hungUp = new Promise<void>((done) => (hangUp = done))
  const take = (p: chrome.runtime.Port) => {
    if (port || p.sender?.tab?.id !== tabId) return
    port = p
    p.onDisconnect.addListener(() => {
      closed = true
      hangUp()
    })
    ready()
  }
  const onConnect = (p: chrome.runtime.Port) => {
    if (p.name !== RACE_PORT) return
    waiting.push(p)
    take(p)
  }
  chrome.runtime.onConnect.addListener(onConnect)
  try {
    // Pinned only once it's there: a strip with more tabs than fit scrolls to a tab that comes on screen,
    // but not to a pinned one, and the race would run out of sight.
    const index = (await chrome.tabs.query({ windowId, pinned: true })).length
    const tab = await chrome.tabs.create({ windowId, index, url: chrome.runtime.getURL('race.html'), active: true })
    tabId = tab.id!
    waiting.forEach(take)
    await Promise.race([connected, nap(6000)])
    if (port) await patiently(() => chrome.tabs.update(tabId, { pinned: true })).catch(() => {})
  } finally {
    chrome.runtime.onConnect.removeListener(onConnect)
    // An old race page reopened in this very moment: hang up, so it says its race is over.
    waiting.filter((p) => p !== port).forEach((p) => p.disconnect())
  }
  if (!port) {
    await chrome.tabs.remove(tabId).catch(() => {})
    throw new Error('the race page did not open')
  }
  return {
    tabId,
    gone: () => closed,
    hungUp,
    say: (s) => {
      try {
        if (!closed) port!.postMessage(s)
      } catch {
        closed = true
      }
    },
  }
}

/** Still the commentary, and not a page someone opened (or is opening) in its tab. */
const isBox = (tab: Tab) => (tab.pendingUrl || tab.url || '') === chrome.runtime.getURL('race.html')

/** Closes the commentary. A page someone opened in its tab stays, unpinned. */
async function closeBox(tabId: number): Promise<void> {
  const tab = await chrome.tabs.get(tabId).catch(() => null)
  if (!tab) return
  if (isBox(tab)) await patiently(() => chrome.tabs.remove(tabId), 15000)
  else await patiently(() => chrome.tabs.update(tabId, { pinned: false }), 15000)
}

/**
 * Saves the loser in the Stash space, then closes it: 'kept' when it can't be saved, when someone is
 * using it (the commentary is on screen otherwise), or when it won't close.
 */
async function saveAndClose(id: number, windowId: number, gone: () => boolean): Promise<'saved' | 'kept'> {
  const tab = await chrome.tabs.get(id).catch(() => null)
  // Someone may have started a call in it, or moved it, since the last overtake.
  if (!tab || tab.active || tab.windowId !== windowId || !raceable([tab]).length) return 'kept'
  const url = tab.url!
  const spaceId = await stashSpaceId()
  const stack =
    (await chrome.bookmarks.getChildren(spaceId)).find((k) => !k.url && k.title === RACE_STACK_TITLE) ??
    (await chrome.bookmarks.create({ parentId: spaceId, index: 0, title: RACE_STACK_TITLE }))
  if (!(await chrome.bookmarks.getChildren(stack.id)).some((b) => b.url === url)) {
    await chrome.bookmarks.create({ parentId: stack.id, index: 0, title: (tab.title ?? '').trim() || url, url })
  }
  // "Let it live" can still come while the bookmark is being written.
  if (gone()) return 'kept'
  // A page with unsaved work asks first. Chrome answers only once the tab is gone, so never if the
  // person stays; Firefox answers at once. Either way, look whether it is still there. The bookmark stays
  // even then: the question may still be open, and the answer can still be "Leave".
  await Promise.race([chrome.tabs.remove(id).catch(() => {}), nap(LEAVE_MS)])
  return (await chrome.tabs.get(id).catch(() => null)) ? 'kept' : 'saved'
}

/**
 * Puts the runners back, each right after the nearest tab that was on its left before. First all of
 * them go to the end, so nobody is looked up while still out of place. A runner that someone pinned,
 * grouped or took elsewhere meanwhile stays where they put it.
 */
async function putBack(windowId: number, before: Tab[], runners: Tab[]): Promise<void> {
  const here = await chrome.tabs.query({ windowId })
  const back = runners.filter((r) => here.some((t) => t.id === r.id && isLoose(t))).map((r) => r.id!)
  for (const id of back) await move(id, -1).catch(() => {})
  // A tab that was pinned or put elsewhere since is no landmark any more.
  const old = before.filter((b) => back.includes(b.id!) || here.some((t) => t.id === b.id && t.pinned === b.pinned && !runners.some((r) => r.id === b.id))).map((t) => t.id!)
  for (const id of back) {
    const now = await chrome.tabs.query({ windowId })
    // Never in among the pinned tabs: Chrome would put it right after them, Firefox wouldn't move it at all.
    const at = Math.max(afterNeighbour(old, now.map((t) => t.id!), id), now.filter((t) => t.pinned).length)
    await move(id, at).catch(() => {})
  }
}

let racing = false

/** `seed` and `pace` are for the tests and the film: which race, and how fast (1 is real time). */
export async function raceTabs(windowId: number, opts: { seed?: number; pace?: number } = {}): Promise<RaceResult> {
  if (racing) return { ran: false, busy: true }
  racing = true
  try {
    const before = await chrome.tabs.query({ windowId })
    const runners = pickRunners(before)
    if (!runners.length) return { ran: false }
    const { start, moves, finish } = planRace(runners.length, opts.seed ?? raceSeed())
    const who = (i: number): Runner => ({ title: runners[i].title || runners[i].url || '', url: runners[i].url ?? '' })
    const active = before.find((t) => t.active)?.id
    const loser = finish[finish.length - 1]
    const box = await openBox(windowId)
    /** Cut short when the race is called off. */
    const wait = (ms: number) => Promise.race([nap(ms * (opts.pace ?? 1)), box.hungUp])
    /** Whether the commentary was what they were looking at, last time we looked. */
    let watching = true
    /** Where the lead is now. Throws when a runner isn't one any more. */
    const lead = async (): Promise<number> => {
      const now = await chrome.tabs.query({ windowId })
      const boxNow = now.find((t) => t.id === box.tabId)
      if (boxNow) watching = boxNow.active && isBox(boxNow)
      for (const r of runners) {
        const t = now.find((x) => x.id === r.id)
        if (!t || !isLoose(t)) throw new Error('a runner left the race')
      }
      return now.filter((t) => t.pinned).length
    }
    let closed = false
    try {
      for (let i = 0; i < start.length; i++) await move(runners[start[i]].id!, (await lead()) + i)
      box.say({ kind: 'start', last: who(start[start.length - 1]) })
      await wait(1300)
      for (const m of moves) {
        const front = await lead()
        if (box.gone()) break
        await move(runners[m.passes].id!, front + m.to)
        box.say({ kind: m.kind, a: who(m.passes), b: who(m.passed), last: who(m.last) })
        await wait(m.hold)
      }
      if (!box.gone()) {
        box.say({ kind: 'over', a: who(loser) })
        // Looked at in between, to know which tab they were on if the commentary is closed now.
        for (let i = 0; i < 6 && !box.gone(); i++) {
          await wait(500)
          await lead()
        }
      }
      if (!box.gone()) {
        const end = await saveAndClose(runners[loser].id!, windowId, box.gone)
        closed = end === 'saved'
        box.say({ kind: end })
        await wait(3000)
      }
    } catch (err) {
      console.warn('Tab race stopped:', err)
      if (!closed) box.say({ kind: 'off' })
      await wait(2000)
    } finally {
      const boxNow = await chrome.tabs.get(box.tabId).catch(() => null)
      if (boxNow) watching = boxNow.active && boxNow.windowId === windowId && isBox(boxNow)
      // First back to the tab they started from, unless they have moved on to another one: later, it could
      // pull them away from what they do next.
      if (watching && active !== undefined && !(closed && active === runners[loser].id)) await patiently(() => chrome.tabs.update(active, { active: true })).catch(() => {})
      await closeBox(box.tabId).catch(() => {})
      await putBack(windowId, before, runners).catch(() => {})
    }
    return closed ? { ran: true, closed: who(loser).title } : { ran: true }
  } finally {
    racing = false
  }
}
