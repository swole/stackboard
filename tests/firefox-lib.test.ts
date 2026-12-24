// The app's own code as Firefox runs it: chrome.* stubbed, extension pages on moz-extension://, and every
// request recorded. Checks what the unit suite can't, since IS_FIREFOX is settled when a file loads.
//   npx esbuild tests/firefox-lib.test.ts --bundle --platform=node --format=esm --outfile=t.mjs && node t.mjs
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

let fails = 0
function eq(name: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) fails++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms))

// ---------- the stubs ----------
const granted = new Set<string>()
/** What Firefox's prompt answers next. */
let answer = true
let asked: string[][] = []
type Sent = { url: string; method: string; body: Record<string, unknown> | null }
let sent: Sent[] = []
const area = () => {
  let data: Record<string, unknown> = {}
  return {
    get: async (k?: string | string[] | null) => {
      if (k == null) return { ...data }
      return Object.fromEntries((Array.isArray(k) ? k : [k]).filter((x) => x in data).map((x) => [x, data[x]]))
    },
    set: async (o: Record<string, unknown>) => void Object.assign(data, o),
    remove: async (k: string | string[]) => void (Array.isArray(k) ? k : [k]).forEach((x) => delete data[x]),
    reset: () => void (data = {}),
  }
}
const local = area()
const sync = area()
const session = area()
const event = { addListener() {}, removeListener() {} }
const made: Record<string, unknown>[] = []
const moved: Record<string, unknown>[] = []
const nodes: Record<string, unknown> = {}
let nextId = 0
type Changes = Record<string, { oldValue?: unknown; newValue?: unknown }>
const changed = { storage: [] as ((c: Changes, area: string) => void)[] }
const g = globalThis as Record<string, unknown>
g.chrome = {
  runtime: {
    id: 'stackboard@getstackboard.com',
    getURL: (p: string) => `moz-extension://7a6f3c2e-1b4d-4e8f-9a0b-5c6d7e8f9a0b/${p}`,
    getManifest: () => ({ version: '0.0.0', permissions: ['bookmarks', 'tabs', 'storage'] }),
    onMessage: event,
  },
  management: { getSelf: async () => ({ installType: 'normal' }) },
  permissions: {
    contains: async ({ data_collection }: { data_collection: string[] }) => data_collection.every((d) => granted.has(d)),
    request: async ({ data_collection }: { data_collection: string[] }) => {
      asked.push(data_collection)
      if (answer) data_collection.forEach((d) => granted.add(d))
      return answer
    },
  },
  storage: { local, sync, session, managed: { get: async () => ({}) }, onChanged: { ...event, addListener: (f: (c: Changes, area: string) => void) => void changed.storage.push(f) } },
  bookmarks: {
    get: async (id: string) => [nodes[id]],
    getSubTree: async (id: string) => [nodes[id]],
    getChildren: async () => [],
    create: async (o: Record<string, unknown>) => {
      made.push(o)
      return { ...o, id: `new${++nextId}` }
    },
    move: async (id: string, to: Record<string, unknown>) => void moved.push({ id, ...to }),
  },
  tabs: { create: async () => ({}), onActivated: event, onRemoved: event, onUpdated: event, query: async () => [] },
}
if (typeof navigator === 'undefined') g.navigator = {}
Object.defineProperty(globalThis.navigator, 'userAgent', { value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:160.0) Gecko/20100101 Firefox/160.0', configurable: true })
const polar: Record<string, unknown> = {}
const gates = new Map<string, Promise<void>>()
g.fetch = async (url: string, init: { method?: string; body?: string } = {}) => {
  sent.push({ url: String(url), method: init.method ?? 'GET', body: init.body ? JSON.parse(init.body) : null })
  const at = String(url).split('/').pop() ?? ''
  await gates.get(at)
  const body = polar[at] ?? { ready: true }
  return { ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) }
}
const reset = () => {
  granted.clear()
  asked = []
  sent = []
  made.length = 0
  moved.length = 0
  answer = true
  local.reset()
  sync.reset()
}

// A tab opening with a key already on this computer: `initPro` runs once a page, so each case is a process
// of its own (this file again, with the case's name).
const CASES: Record<string, { license: object; want: unknown[] }> = {
  'a checked key': { license: { key: 'SB-12345678-1234-1234-1234-123456789ABC', activationId: 'act1', status: 'granted', checkedAt: Date.now(), okAt: Date.now() }, want: ['pro', 'pro', []] },
  'a key whose activation was cut short': { license: { key: 'SB-12345678-1234-1234-1234-123456789ABC', activationId: 'act1' }, want: ['paused', 'pro', ['validate']] },
}
const only = process.argv[2]
if (only) {
  const { PRO_BENEFIT_ID } = await import('../src/lib/proPlan')
  const { usePro, initPro } = await import('../src/lib/pro')
  polar.validate = { id: 'k', status: 'granted', benefit_id: PRO_BENEFIT_ID, activation: { id: 'act1' } }
  granted.add('authenticationInfo')
  await local.set({ proLicense: CASES[only].license })
  initPro()
  for (let t = 0; t < 40 && !usePro.getState().ready; t++) await tick(50)
  const first = usePro.getState().state.kind
  await tick(3400)
  eq(`opening a tab with ${only}`, [first, usePro.getState().state.kind, sent.map((s) => s.url.split('/').pop())], CASES[only].want)
  process.exit(fails ? 1 : 0)
}
for (const name of Object.keys(CASES)) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), name], { encoding: 'utf8' })
  process.stdout.write(r.stdout)
  if (r.status !== 0) fails++
}

const { IS_FIREFOX } = await import('../src/lib/platform')
eq('the stubs read as Firefox', IS_FIREFOX, true)

// ---------- Tidy: even the "is it on?" question waits for the OK (its Origin names the install) ----------
const tidy = await import('../src/lib/tidy')
reset()
eq('tidy: no request before the OK, and the button and coach mark still show', [await tidy.checkReady(), tidy.useTidy.getState().ready, sent.length], [true, null, 0])
granted.add('bookmarksInfo')
eq('tidy: with the OK on record the server is asked', [await tidy.checkReady(), tidy.useTidy.getState().ready, sent.map((s) => s.method)], [true, true, ['GET']])

// ---------- the key: no more goes along than was allowed ----------
const { usePro } = await import('../src/lib/pro')
const KEY = 'SB-12345678-1234-1234-1234-123456789ABC'
const { cleanKey } = await import('../src/lib/proPlan')
eq('the test key reads as a key', cleanKey(KEY) !== null, true)
polar.activate = { id: 'act1', license_key: { status: 'granted' } }
const { PRO_BENEFIT_ID } = await import('../src/lib/proPlan')
polar.validate = { id: 'k', status: 'granted', benefit_id: PRO_BENEFIT_ID, activation: { id: 'act1' } }
reset()
await usePro.getState().activate(KEY)
eq('key: Firefox is asked about the key alone', asked, [['authenticationInfo']])
const label = () => sent.find((s) => s.url.endsWith('/activate'))?.body?.label
eq('key: the computer is named without its browser or system', label(), 'A computer')
reset()
usePro.setState({ license: null })
granted.add('technicalAndInteraction')
await usePro.getState().activate(KEY)
eq('key: with the OK for technical data it says which', label(), 'Firefox on Windows')

// ---------- the key stays on this computer ----------
const DAY = 86_400_000
eq('key: activated, it is kept on this computer and never put in sync', [usePro.getState().state.kind, !!((await local.get('proLicense')).proLicense as { key?: string })?.key, 'proKey' in (await sync.get(null))], ['pro', true, false])
const followed = () => changed.storage.at(-1)!

// The page as it opens on a second computer: sync holds the trial, and a key some other browser put there.
reset()
await sync.set({ proKey: { key: KEY }, proTrial: { startedAt: Date.now() - 12.5 * DAY, auto: true } })
usePro.setState({ ready: false, license: null, trialStartedAt: null, note: null })
const { initPro } = await import('../src/lib/pro')
initPro()
for (let t = 0; t < 40 && !usePro.getState().ready; t++) await tick(50)
await tick(3300)
eq('a key in sync is not read: the trial shows as it is, nobody is asked, nothing is sent', [usePro.getState().state.kind, usePro.getState().license, asked.length, sent.length], ['trial', null, 0, 0])
followed()({ proKey: { newValue: { key: KEY } } }, 'sync')
await tick()
eq('a key arriving through sync changes nothing', [usePro.getState().license, sent.length], [null, 0])

// Another tab on this computer.
const kept = { key: KEY, activationId: 'act1', status: 'granted', checkedAt: Date.now(), okAt: Date.now() }
followed()({ proLicense: { newValue: { key: KEY, activationId: 'act1' } } }, 'local')
eq('another tab is still activating: no change here yet', usePro.getState().state.kind, 'trial')
followed()({ proLicense: { newValue: kept } }, 'local')
eq('another tab activated the key: Pro is on here too', usePro.getState().state.kind, 'pro')
followed()({ proLicense: { oldValue: kept } }, 'local')
eq('another tab removed it: off here too', [usePro.getState().state.kind, usePro.getState().license], ['trial', null])

// The OK taken back in Firefox's settings: checks go quiet, and a click asks again.
reset()
const old = { ...kept, checkedAt: Date.now() - 20 * DAY, okAt: Date.now() - 20 * DAY }
await local.set({ proLicense: old })
usePro.setState({ license: old, state: { kind: 'paused', reason: 'offline' }, trialStartedAt: null, note: null } as never)
await usePro.getState().check()
eq('OK taken back: a new tab sends nothing and asks nobody', [sent.length, asked.length], [0, 0])
await usePro.getState().check(true)
eq('OK taken back: Check again asks, and Pro is on', [asked, usePro.getState().state.kind], [[['authenticationInfo']], 'pro'])
answer = false
granted.clear()
usePro.setState({ note: null })
await usePro.getState().check(true)
eq('declined: it says why', (usePro.getState().note ?? '').startsWith('Firefox needs your OK'), true)

// Removing the key gives its place back, which needs the OK as well.
reset()
usePro.setState({ license: kept, state: { kind: 'pro' }, note: null } as never)
await usePro.getState().remove()
eq('remove: asks, frees the place, forgets the key', [asked, sent.map((s) => s.url.split('/').pop()), usePro.getState().license], [[['authenticationInfo']], ['deactivate'], null])
reset()
answer = false
usePro.setState({ license: kept, state: { kind: 'pro' }, note: null } as never)
await usePro.getState().remove()
eq('remove, declined: nothing is sent and the key still goes', [sent.length, usePro.getState().license], [0, null])
eq('remove, declined: it says the place is still taken', (usePro.getState().note ?? '').includes('Polar still counts it'), true)

// ---------- a check and a Remove at the same moment ----------
const stored = async () => ((await local.get('proLicense')).proLicense as { key?: string } | undefined)?.key ?? null
const due = { ...kept, checkedAt: Date.now() - 4 * DAY, okAt: Date.now() - 4 * DAY }
/** Polar's answers to `path` wait until the returned function is called. */
function hold(path: string): () => void {
  let go = () => {}
  gates.set(path, new Promise<void>((r) => (go = r)))
  return () => {
    go()
    gates.delete(path)
  }
}
reset()
granted.add('authenticationInfo')
await local.set({ proLicense: due })
usePro.setState({ license: due, state: { kind: 'pro' }, trialStartedAt: null, note: null } as never)
let go = hold('validate')
let running = usePro.getState().check()
await tick()
await local.remove('proLicense') // another tab removed the key while this one waits for Polar
go()
await running
eq('a check that ends after a Remove in another tab leaves the key gone', [await stored(), usePro.getState().license, usePro.getState().state.kind], [null, null, 'free'])

await local.set({ proLicense: due })
usePro.setState({ license: due, state: { kind: 'pro' }, trialStartedAt: null, note: null } as never)
go = hold('deactivate')
const answerCheck = hold('validate')
const removing = usePro.getState().remove()
await tick()
running = usePro.getState().check() // the check a new tab starts after 3 seconds, Polar still busy with the Remove
await tick()
go()
await removing
answerCheck()
await running
eq('a check that starts during a Remove leaves the key gone', [await stored(), usePro.getState().license], [null, null])

const renewed = 'SB-RENEWED-1234-1234-1234-123456789ABC'
await local.set({ proLicense: due })
usePro.setState({ license: due, state: { kind: 'pro' }, trialStartedAt: null, note: null } as never)
go = hold('validate')
running = usePro.getState().check()
await tick()
await local.set({ proLicense: { ...kept, key: renewed } }) // a new key activated in another tab
go()
await running
eq('a check of the old key never replaces a new one', [await stored(), usePro.getState().license?.key, usePro.getState().state.kind], [renewed, renewed, 'pro'])

const noPlace = { key: KEY, status: 'device-limit', checkedAt: Date.now() - 4 * DAY }
await local.set({ proLicense: noPlace })
usePro.setState({ license: noPlace, state: { kind: 'paused', reason: 'device-limit' }, trialStartedAt: null, note: null } as never)
go = hold('activate')
running = usePro.getState().check(true)
await tick()
await local.remove('proLicense')
sent = []
go()
await running
await tick()
eq('a place taken for a key removed meanwhile is given back', [await stored(), sent.map((x) => x.url.split('/').pop())], [null, ['deactivate']])

// ---------- separators ----------
const { boardLinks, findDuplicates } = await import('../src/lib/cleanupPlan')
const sep = (id: string, index: number) => ({ id, title: '', url: 'data:', type: 'separator', index })
const link = (id: string, index: number) => ({ id, title: id, url: `https://${id}.example/`, type: 'bookmark', index })
const stack = { id: 'st', parentId: 'sp', index: 0, title: 'Docs', type: 'folder', children: [link('a', 0), sep('s1', 1), link('b', 2), sep('s2', 3), link('c', 4)] }
const links = boardLinks({ id: 'root', title: 'Stackboard', children: [{ id: 'sp', title: 'Work', index: 0, children: [stack] }] })
eq('clean-up: separators are neither links nor duplicates', [links.map((l) => l.id), findDuplicates(links).length], [['a', 'b', 'c'], 0])

const bm = await import('../src/lib/bookmarks')
reset()
nodes.st = stack
const snap = await bm.snapshotNode('st')
await bm.recreateNode(snap!) // what the background script runs for an Undo
eq(
  'undo: a separator comes back as a separator, links as links',
  made.map((m) => [m.type ?? null, m.url ?? null]),
  [[null, null], [null, 'https://a.example/'], ['separator', null], [null, 'https://b.example/'], ['separator', null], [null, 'https://c.example/']],
)

// ---------- moves: Firefox puts a node at the index it's given, Chrome one before it on the way down ----------
reset()
nodes.x = { id: 'x', parentId: 'st', index: 0, title: 'x' }
await bm.moveBookmark('x', 'st', 3)
await bm.moveBookmark('x', 'other', 3)
eq('moves: one less on the way down in the same folder, as given elsewhere', moved.map((m) => m.index), [2, 3])

await tick()
console.log(fails ? `\n${fails} FAILED` : '\nALL PASS')
process.exit(fails ? 1 : 0)
