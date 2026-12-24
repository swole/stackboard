import { create } from 'zustand'
import { IS_EXTENSION } from './bookmarks'
import { readLocksSettled } from './company'
import { IS_FIREFOX } from './platform'
import { usePro } from './pro'
import {
  REF_API,
  REF_KEYS,
  activateDue,
  makeSecret,
  dayToNote,
  notePaid,
  openCheckDue,
  readCode,
  readDays,
  readFriend,
  readSecret,
  readSeen,
  readShared,
  readSpans,
  readStatus,
  readStoredStatus,
  serverTime,
  shareToNote,
  statusDue,
  type RefDays,
  type RefFriend,
  type RefSeen,
  type RefStatus,
  type Span,
} from './refPlan'

// Give Pro, get Pro on this computer: the link, the server's answer, the friend's days and the
// paid time that months from friends wait for. The rules are in refPlan.ts; pro.ts reads the same
// sync keys to count months from friends as Pro. Everything here syncs through Chrome, so a
// profile's computers share one secret, one link and one count. The calls go to
// getstackboard.com/api/ref with the secret and a code, nothing else; the friend's first name (the
// link's #n=) stays on the friend's computers. The server's Blob allowance is small, so a link is
// checked only after it has been shared (refPlan statusDue, openCheckDue), and a friend never
// checks: their 6 months come in the answer to their third day's call.

/** local: { at }. The last call that got no answer, on this computer (refPlan REF_RETRY_MS). */
const TRY_KEY = 'refTry'
const TIMEOUT_MS = 10_000

export type RefNote = 'network' | 'busy' | 'off' | null
/** What asks the server about the link: a new tab ('background') or Give Pro, get Pro opening ('open'). */
export type RefCheck = 'background' | 'open'

interface RefStore {
  ready: boolean
  /** The company's pro lock, or Firefox (REF_OFF): nothing of this shows, and nothing is sent. */
  locked: boolean
  secret: string | null
  friend: RefFriend | null
  days: RefDays
  status: RefStatus | null
  /** When this profile last shared its link (sync refShared). */
  shared: number | null
  paid: Span[]
  seen: RefSeen
  busy: boolean
  /** Why the last Get my link failed, for Settings. */
  note: RefNote
  /** Makes this profile's link (once); nothing is checked until it has been shared. */
  getLink: () => Promise<boolean>
  /** Asks the server how the link is doing, when `trigger` is due (refPlan statusDue, openCheckDue). */
  check: (trigger?: RefCheck) => Promise<void>
  /** The link went out (Copy, a share button, copied by hand): the background checks count from now. */
  noteShare: () => void
  /** The cards told the person something: keep it so no computer says it again. */
  markSeen: (patch: Partial<RefSeen>) => void
}

const EMPTY_DAYS: RefDays = { days: [] }

/**
 * Give Pro, get Pro is off in Firefox: the invite page hands its code over through
 * externally_connectable, which Firefox doesn't have, and the calls would need a consent of their own.
 */
const REF_OFF = IS_FIREFOX

async function post(body: object): Promise<{ status: number; body: Record<string, unknown> }> {
  try {
    const r = await fetch(REF_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    let data: unknown = null
    try {
      data = await r.json()
    } catch {
      // not JSON
    }
    return { status: r.status, body: data && typeof data === 'object' ? (data as Record<string, unknown>) : {} }
  } catch {
    return { status: 0, body: {} }
  }
}

/** One referral call at a time across this computer's tabs; a lock held too long is skipped (pro.ts does the same). */
async function exclusive<T>(fn: () => Promise<T>): Promise<T | undefined> {
  if (!navigator.locks?.request) return fn()
  try {
    return await navigator.locks.request('stackboard-ref', { signal: AbortSignal.timeout(5000) }, fn)
  } catch (err) {
    if ((err as Error)?.name === 'AbortError' || (err as Error)?.name === 'TimeoutError') return undefined
    throw err
  }
}

async function triedAt(): Promise<number | null> {
  const v = (await chrome.storage.local.get(TRY_KEY))[TRY_KEY] as { at?: unknown } | undefined
  return typeof v?.at === 'number' ? v.at : null
}

function markTried(failed: boolean): void {
  void (failed ? chrome.storage.local.set({ [TRY_KEY]: { at: Date.now() } }) : chrome.storage.local.remove(TRY_KEY)).catch(() => {})
}

/** This profile's secret, made the first time it's needed. */
async function ensureSecret(): Promise<string> {
  const held = readSecret((await chrome.storage.sync.get(REF_KEYS.secret))[REF_KEYS.secret])
  if (held) return held
  const secret = makeSecret(crypto.getRandomValues(new Uint8Array(16)))
  await chrome.storage.sync.set({ [REF_KEYS.secret]: secret })
  useReferral.setState({ secret })
  return secret
}

export const useReferral = create<RefStore>((set, get) => ({
  ready: !IS_EXTENSION,
  locked: REF_OFF,
  secret: null,
  friend: null,
  days: EMPTY_DAYS,
  status: null,
  shared: null,
  paid: [],
  seen: { wins: 0, gift: false, giftDay: 0 },
  busy: false,
  note: null,

  getLink: async () => {
    if (!IS_EXTENSION || get().locked) return false
    if (get().status?.code) return true
    set({ busy: true, note: null })
    try {
      const done = await exclusive(async () => {
        const secret = await ensureSecret()
        const r = await post({ action: 'new', secret })
        const code = readCode(r.body.code)
        if (r.status !== 200 || !code) {
          set({ note: r.status === 429 ? 'busy' : r.status === 503 && r.body.reason === 'off' ? 'off' : 'network' })
          return false
        }
        // The link is kept for every computer on the profile. Nobody can have joined a link that
        // was never shared, so there's nothing to ask yet (checkedAt 0: not asked).
        const kept = readStoredStatus((await chrome.storage.sync.get(REF_KEYS.status))[REF_KEYS.status])
        const status: RefStatus = kept?.code === code ? kept : { code, joined: 0, wins: [], checkedAt: 0 }
        set({ status })
        await chrome.storage.sync.set({ [REF_KEYS.status]: status })
        return true
      })
      return !!done
    } finally {
      set({ busy: false })
    }
  },

  check: async (trigger = 'background') => {
    if (!IS_EXTENSION || get().locked) return
    await exclusive(async () => {
      const s = get()
      if (!s.status?.code) return
      const secret = s.secret ?? readSecret((await chrome.storage.sync.get(REF_KEYS.secret))[REF_KEYS.secret])
      if (!secret) return
      const p = { sharedAt: s.shared, checkedAt: s.status.checkedAt, now: Date.now(), triedAt: await triedAt() }
      if (!(trigger === 'open' ? openCheckDue(p) : statusDue(p))) return
      await askStatus(secret)
    })
  },

  noteShare: () => {
    if (!IS_EXTENSION || get().locked) return
    const now = Date.now()
    if (!shareToNote(get().shared, now)) return
    set({ shared: now })
    void chrome.storage.sync.set({ [REF_KEYS.shared]: { at: now } }).catch(() => {})
  },

  markSeen: (patch) => {
    const seen = { ...get().seen, ...patch }
    set({ seen })
    if (IS_EXTENSION) void chrome.storage.sync.set({ [REF_KEYS.seen]: seen }).catch(() => {})
  },
}))

/** The status call; the answer is kept in sync for every computer on the profile. */
async function askStatus(secret: string): Promise<void> {
  const r = await post({ action: 'status', secret })
  const status = r.status === 200 ? readStatus(r.body, Date.now()) : null
  markTried(!status)
  if (!status?.code) return
  useReferral.setState({ status })
  await chrome.storage.sync.set({ [REF_KEYS.status]: status }).catch(() => {})
}

/**
 * A friend's new tab: counts today (3 different days within 30 of the claim), and once they're in
 * and 48 hours have passed, tells the server. Its answer starts the friend's 6 months (kept in
 * refFriend), and the person who shared gets theirs on the server's side.
 */
async function countDay(): Promise<void> {
  const { friend } = useReferral.getState()
  if (!friend || friend.wonAt) return
  const now = Date.now()
  let days = useReferral.getState().days
  const today = dayToNote({ friend, days, now })
  if (today) {
    // Read again first: another computer on the profile may have counted a day meanwhile.
    days = readDays((await chrome.storage.sync.get(REF_KEYS.days))[REF_KEYS.days])
    if (!days.days.includes(today) && !days.settledAt) {
      days = { ...days, days: [...days.days, today].sort() }
      useReferral.setState({ days })
      await chrome.storage.sync.set({ [REF_KEYS.days]: days })
    }
  }
  if (!activateDue({ friend, days, now, triedAt: await triedAt() })) return
  const secret = readSecret((await chrome.storage.sync.get(REF_KEYS.secret))[REF_KEYS.secret])
  if (!secret) return
  const r = await post({ action: 'activate', code: friend.code, secret })
  if (r.status === 200 && typeof r.body.at === 'number') {
    markTried(false)
    const won: RefFriend = { ...friend, wonAt: serverTime(r.body.at, now) }
    const settled = { ...days, settledAt: now }
    useReferral.setState({ friend: won, days: settled })
    await chrome.storage.sync.set({ [REF_KEYS.friend]: won, [REF_KEYS.days]: settled })
    return
  }
  // Too early by the server's clock, or no answer: try again on a later new tab.
  if (r.status === 0 || r.status >= 500 || r.status === 425 || r.status === 429) markTried(true)
  else {
    // The server won't take it (it has no such claim): stop asking.
    const settled = { ...days, settledAt: now }
    useReferral.setState({ days: settled })
    await chrome.storage.sync.set({ [REF_KEYS.days]: settled })
  }
}

/** Paid time, so months from friends wait for it: stretched at most once a day while a key is on. */
async function notePaidTime(): Promise<void> {
  const s = useReferral.getState()
  if (!s.friend && !s.status?.code) return
  const pro = usePro.getState()
  const next = notePaid(s.paid, Date.now(), pro.state.kind === 'pro')
  if (!next) return
  useReferral.setState({ paid: next })
  await chrome.storage.sync.set({ [REF_KEYS.paid]: { spans: next } })
}

/** Waits for Pro's first read (its state decides the paid time). */
function proReady(): Promise<void> {
  if (usePro.getState().ready) return Promise.resolve()
  return new Promise((resolve) => {
    const stop = usePro.subscribe((s) => {
      if (!s.ready) return
      stop()
      resolve()
    })
  })
}

let started = false

/** Once per new tab: reads what's kept, follows other tabs and computers, and talks to the server when due. */
export function initReferral(): void {
  if (started) return
  started = true
  if (!IS_EXTENSION) return
  void (async () => {
    try {
      const [sync, locks] = await Promise.all([chrome.storage.sync.get(Object.values(REF_KEYS)), readLocksSettled()])
      useReferral.setState({
        ready: true,
        locked: locks.pro || REF_OFF,
        secret: readSecret(sync[REF_KEYS.secret]),
        friend: readFriend(sync[REF_KEYS.friend]),
        days: readDays(sync[REF_KEYS.days]),
        status: readStoredStatus(sync[REF_KEYS.status]),
        shared: readShared(sync[REF_KEYS.shared]),
        paid: readSpans(sync[REF_KEYS.paid]),
        seen: readSeen(sync[REF_KEYS.seen]),
      })
      // School mode: nothing is counted or sent under the company's pro lock.
      if (locks.pro || REF_OFF) return
      await proReady()
      await exclusive(async () => {
        await countDay().catch(() => {})
        await notePaidTime().catch(() => {})
      })
      setTimeout(() => void useReferral.getState().check('background'), 2000)
    } catch {
      useReferral.setState({ ready: true })
    }
  })()

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return
    const patch: Partial<RefStore> = {}
    if (REF_KEYS.secret in changes) patch.secret = readSecret(changes[REF_KEYS.secret].newValue)
    if (REF_KEYS.friend in changes) patch.friend = readFriend(changes[REF_KEYS.friend].newValue)
    if (REF_KEYS.days in changes) patch.days = readDays(changes[REF_KEYS.days].newValue)
    if (REF_KEYS.status in changes) patch.status = readStoredStatus(changes[REF_KEYS.status].newValue)
    if (REF_KEYS.shared in changes) patch.shared = readShared(changes[REF_KEYS.shared].newValue)
    if (REF_KEYS.paid in changes) patch.paid = readSpans(changes[REF_KEYS.paid].newValue)
    if (REF_KEYS.seen in changes) patch.seen = readSeen(changes[REF_KEYS.seen].newValue)
    if (Object.keys(patch).length) useReferral.setState(patch)
  })
}

/** School mode changed while the board is open (the board's policy refresh, as setProLock). */
export function setReferralLock(on: boolean): void {
  const locked = on || REF_OFF
  if (useReferral.getState().locked !== locked) useReferral.setState({ locked })
}
