import { create } from 'zustand'
import { IS_EXTENSION } from './bookmarks'
import { readLocksSettled } from './company'
import { installedAt, visit } from './onboarding'
import { openInNewTab } from './tabs'
import {
  FOUNDING_ENDS,
  LICENSE_API,
  PRO_ORG_ID,
  checkoutPlan,
  checkoutUrl,
  cleanKey,
  decideEarlyTodo,
  isEarlyUser,
  lifetimeCheckoutUrl,
  lifetimeOfferUrl,
  needsCheck,
  olderTrialWins,
  proState,
  readActivation,
  readEarlyTodo,
  readTrial,
  readValidation,
  type CheckoutFrom,
  type CheckoutSurface,
  type License,
  type ProState,
  type ProSub,
} from './proPlan'
import { BROWSER, IS_FIREFOX, isDevBuild, systemFromUserAgent } from './platform'
import { FEEDBACK, KEY_CHECK, askConsent, consentApplies, hasConsent } from './dataConsent'
import { REF_KEYS, readFriend, readSpans, readStoredStatus, refUntil, type RefFriend, type RefStatus, type Span } from './refPlan'

// Stackboard Pro on this computer (0.7.0); the rules are in proPlan.ts.
// The key syncs through Chrome (storage.sync), so every computer signed in to the same Chrome
// profile picks it up and activates itself once (Polar allows five). Each computer keeps its own
// activation and Polar's last answer in storage.local. The trial start and the early-user mark
// sync too, so a second computer neither restarts the trial nor loses the mark.
// Polar is the only server involved, and its license API answers any origin: no host permission.
// Firefox: the key goes to Polar only once the person has given Firefox's OK for it (dataConsent.ts,
// asked when they press Activate); until then every key check reads as offline.

const KEY = 'proKey' // sync: { key }
/**
 * Firefox: a key stays on the computer it was pasted on, in local storage alone. Checking it takes
 * Firefox's OK on each computer, and only a click can ask for that, so a key that came through sync
 * could never switch Pro on by itself: the person pastes it, and that click asks. Nothing in sync is
 * read or written as a key there. Chrome and Edge sync it, and every computer activates itself.
 */
export const KEY_STAYS = IS_FIREFOX
const LICENSE = 'proLicense' // local: License
/** sync: { startedAt, auto? }. `auto` (0.9.2): the trial started by itself on install (background.ts). */
const TRIAL = 'proTrial'
/** sync: ProSub. The plan behind the key, when Polar described it at purchase (0.8.0). */
export const SUB_KEY = 'proSub'
/**
 * local: { at, lifetime?, offer? }. This computer opened the checkout; Settings shows the finishing steps
 * for a day. `lifetime` (0.9.2): it was the Pro for life checkout, so Back to checkout opens that one
 * again; `offer` (0.9.4): at the founding offer, which Back to checkout opens again too.
 */
const CHECKOUT_KEY = 'proCheckout'
/** sync: { from, at }. background.ts sets it when an update arrives from a version before Pro. */
export const EARLY_KEY = 'proEarly'
/** sync: { keep, at }. 0.8.0: whether an early user keeps making to-do lists free (they already had one). */
export const EARLY_TODO_KEY = 'proEarlyTodo'
/**
 * localStorage, outside the extension only (vite preview): 'free' | 'trial' | 'auto-trial' | 'pro' |
 * 'pro-early' | 'pro-lifetime' | 'early' | 'early-todo' | 'checkout'.
 */
const PREVIEW = 'stackable:proPreview'

const TIMEOUT_MS = 10_000

interface ProStore {
  ready: boolean
  /** Installed before Pro: the early price applies. */
  early: boolean
  /** 0.8.0: an early user who already had a to-do list keeps making them free; null until decided. */
  earlyTodo: boolean | null
  license: License | null
  trialStartedAt: number | null
  /** 0.9.2: the trial (running or over) started by itself on install: the reverse trial. */
  trialAuto: boolean
  state: ProState
  busy: boolean
  /** The last problem with a key, in words for Settings. */
  note: string | null
  /** When this computer last opened the checkout (cleared once Pro is on). */
  checkoutAt: number | null
  /** 0.9.2: that checkout was Pro for life. */
  checkoutLifetime: boolean
  /** 0.9.4: ...at the founding offer ("Didn't get Pro?" after The price). */
  checkoutOffer: boolean
  /** The plan behind the key, when Polar described it. */
  sub: ProSub | null
  /** Opening the checkout: remembered so Settings can show what to do next. */
  markCheckout: (lifetime?: boolean, offer?: boolean) => void
  activate: (raw: string) => Promise<boolean>
  /** Asks Polar about the key; `force` asks even when the last answer is recent. */
  check: (force?: boolean) => Promise<void>
  remove: () => Promise<void>
  startTrial: () => Promise<void>
  /** The board loaded: a board made before Pro marks an early user. */
  seeBoard: (rootDateAdded?: number) => void
  /** 0.8.0: an early user's board loaded; decides once whether their to-do lists stay free. */
  decideTodo: (hasLists: boolean) => Promise<void>
}

/**
 * School mode: the company's pro lock (Chrome policy). While it's on, a trial doesn't count here and
 * can't start; a paid key keeps working. Read before the store is ready, then kept in step by the
 * board (setProLock), which sees policy changes. 0.9.6: both read the policy's real answer, however
 * long managed storage takes (readLocksSettled), never the board's 1.5 s race, so a trial never counts
 * as Pro under the lock, and a lock removed since the last answer never hides one.
 */
let lockPro = false

/**
 * Give Pro, get Pro: what sync holds about months from friends (refPlan.ts). Read with the rest of
 * Pro's state, so the first state a tab sees already counts them (a card deciding on a trial that
 * has ended must not miss them), and followed through storage changes; lib/referral.ts writes it.
 */
let ref: { friend: RefFriend | null; status: RefStatus | null; paid: Span[] } = { friend: null, status: null, paid: [] }

function derive(license: License | null, trialStartedAt: number | null): ProState {
  const now = Date.now()
  return proState({ license, trialStartedAt, now, lockPro, refUntil: refUntil({ ...ref, now }) })
}

/** "Chrome on Windows": shown next to each computer in Polar's customer portal. */
async function deviceLabel(): Promise<string> {
  // Firefox has no userAgentData: its name, and the system from the user agent string. Both are
  // technical data, so they go along only with the person's OK for that (never asked for here).
  if (IS_FIREFOX) return (await hasConsent(FEEDBACK)) ? `Firefox on ${systemFromUserAgent(navigator.userAgent) ?? 'a computer'}` : 'A computer'
  const ua = (navigator as Navigator & { userAgentData?: { platform?: string; brands?: { brand: string }[] } }).userAgentData
  const brand = ua?.brands?.map((b) => b.brand).find((b) => /Edge|Brave|Opera|Vivaldi/.test(b))
  return `${brand ?? 'Chrome'} on ${ua?.platform || 'a computer'}`
}

async function post(path: 'activate' | 'validate' | 'deactivate', body: object): Promise<{ status: number; body: unknown }> {
  // Firefox without the person's OK for the key check (dataConsent.ts): nothing is sent, as if offline.
  if (!(await hasConsent(KEY_CHECK))) return { status: 0, body: null }
  try {
    const r = await fetch(`${LICENSE_API}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organization_id: PRO_ORG_ID, ...body }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    let data: unknown = null
    try {
      data = await r.json()
    } catch {
      // 204, or not JSON
    }
    return { status: r.status, body: data }
  } catch {
    return { status: 0, body: null } // offline or timed out
  }
}

/**
 * One key operation at a time across this computer's tabs, so five new tabs opening together
 * don't take five activations. A tab frozen in the background can hold a lock for good (the
 * 0.5.2 root-folder bug), so waiting stops after 5 s and the work is skipped.
 */
async function exclusive<T>(fn: () => Promise<T>): Promise<T | undefined> {
  if (!navigator.locks?.request) return fn()
  try {
    return await navigator.locks.request('stackboard-pro', { signal: AbortSignal.timeout(5000) }, fn)
  } catch (err) {
    if ((err as Error)?.name === 'AbortError' || (err as Error)?.name === 'TimeoutError') return undefined
    throw err
  }
}

/**
 * Activates this computer, then asks Polar about the key. A place this computer already holds for
 * the key is checked again first, so a retry (a new tab closed mid-way, a timeout, the key pasted
 * again) never takes a second of the key's five places. `check`: the key was already kept here, so
 * where local storage is its only record (KEY_STAYS), one removed meanwhile gets its new place back.
 */
async function activateHere(key: string, check = false): Promise<License | { problem: 'unknown-key' | 'device-limit' | 'ended' | 'network' }> {
  const held = await storedLicense()
  if (held?.key === key && held.activationId) {
    const v = await post('validate', { key, activation_id: held.activationId })
    if (v.status === 0) return { problem: 'network' }
    const r = readValidation(v.status, v.body, held, Date.now())
    if (v.status === 200 || r.status === 'revoked') return r
    // Anything else: that place is gone (removed in the portal), so take a new one below.
  }
  const act = await post('activate', { key, label: await deviceLabel() })
  const got = readActivation(act.status, act.body)
  if ('error' in got) return { problem: got.error }
  if (check && KEY_STAYS && !(await keptHere(key))) {
    void post('deactivate', { key, activation_id: got.activationId })
    return { problem: 'network' } // nothing to save: the tab already knows the key is gone
  }
  // Keep the place at once: if this tab closes or Polar goes quiet before the check below, the
  // next try checks this place instead of taking another.
  await saveLicense({ key, activationId: got.activationId }).catch(() => {})
  const v = await post('validate', { key, activation_id: got.activationId })
  return readValidation(v.status, v.body, { key, activationId: got.activationId }, Date.now())
}

async function storedLicense(): Promise<License | undefined> {
  return (await chrome.storage.local.get(LICENSE))[LICENSE] as License | undefined
}

/** KEY_STAYS: this computer still holds `key`. Another tab may have removed or replaced it during a call. */
async function keptHere(key: string): Promise<boolean> {
  return (await storedLicense())?.key === key
}

async function saveLicense(license: License | null): Promise<void> {
  if (license) await chrome.storage.local.set({ [LICENSE]: license })
  else await chrome.storage.local.remove(LICENSE)
}

const NOTES = {
  badKey: "That doesn't look like a license key. Keys start with SB- and are listed at polar.sh/stackboard/portal.",
  'unknown-key': "Polar doesn't know that key. Copy it again from polar.sh/stackboard/portal.",
  'device-limit': 'That key is already on five computers. Remove one under Manage subscription, then try again.',
  network: "Couldn't reach Polar to check the key. Check your connection and try again.",
  ended: 'That key belongs to a subscription that has ended.',
  disabled: 'That key has been turned off.',
  busy: 'Another Stackboard tab is checking your key. Try again in a moment.',
  syncFull: `Pro is on for this computer. ${BROWSER}'s sync storage is full, so paste the key on your other computers too.`,
  placeTaken: "The key is gone from this computer. Polar still counts it as one of your five; free its place in Polar's customer portal.",
  consent: 'Firefox needs your OK before Stackboard checks the key with Polar. Try again and choose Allow.',
} as const

export const usePro = create<ProStore>((set, get) => ({
  ready: !IS_EXTENSION,
  early: false,
  earlyTodo: null,
  license: null,
  trialStartedAt: null,
  trialAuto: false,
  state: { kind: 'free', trialUsed: false },
  busy: false,
  note: null,
  checkoutAt: null,
  checkoutLifetime: false,
  checkoutOffer: false,
  sub: null,

  markCheckout: (lifetime = false, offer = false) => {
    const at = Date.now()
    const atOffer = lifetime && offer
    set({ checkoutAt: at, checkoutLifetime: lifetime, checkoutOffer: atOffer })
    const mark = atOffer ? { at, lifetime, offer: true } : lifetime ? { at, lifetime } : { at }
    if (IS_EXTENSION) void chrome.storage.local.set({ [CHECKOUT_KEY]: mark }).catch(() => {})
  },

  activate: async (raw) => {
    if (!IS_EXTENSION) return false
    const key = cleanKey(raw)
    if (!key) {
      set({ note: NOTES.badKey })
      return false
    }
    // Firefox asks for its OK here, while the click is still being handled (dataConsent.ts): the key
    // goes to Polar only after it. Chrome answers yes at once.
    const consent = askConsent(KEY_CHECK)
    set({ busy: true, note: null })
    try {
      if (!(await consent)) {
        set({ note: NOTES.consent })
        return false
      }
      const done = await exclusive(async () => {
        const got = await activateHere(key)
        if ('problem' in got) {
          set({ note: NOTES[got.problem] })
          return false
        }
        if (got.status === 'unknown-key' || got.status === 'revoked' || got.status === 'disabled') {
          // Not usable: give the place back to the key and keep nothing.
          if (got.activationId) void post('deactivate', { key, activation_id: got.activationId })
          await saveLicense(null).catch(() => {})
          set({ note: got.status === 'revoked' ? NOTES.ended : got.status === 'disabled' ? NOTES.disabled : NOTES['unknown-key'] })
          return false
        }
        // Granted, or Polar went quiet after activating (the next check settles it). The state
        // changes before the synced key does, so this tab's own storage event finds it in place.
        set({ license: got, state: derive(got, get().trialStartedAt), checkoutAt: null })
        await saveLicense(got)
        void chrome.storage.local.remove(CHECKOUT_KEY).catch(() => {})
        if (KEY_STAYS) return true
        try {
          await chrome.storage.sync.set({ [KEY]: { key } })
        } catch {
          // Sync storage full (big to-do lists): Pro stays on here, and says so.
          const local: License = { ...got, localOnly: true }
          await saveLicense(local)
          set({ license: local, note: NOTES.syncFull })
        }
        return true
      })
      if (done === undefined) set({ note: NOTES.busy })
      return !!done
    } finally {
      set({ busy: false })
    }
  },

  check: async (force = false) => {
    if (!IS_EXTENSION || !get().license) return
    // A forced check is a button press (Check again, Activate on this computer): Firefox can ask for
    // its OK there. The checks a new tab runs by itself never ask; without the OK they read as offline.
    const consent = force ? askConsent(KEY_CHECK) : null
    set({ busy: true })
    try {
      if (consent && !(await consent)) {
        set({ note: NOTES.consent })
        return
      }
      await exclusive(async () => {
        // Another tab may have just checked or activated: start from what's stored.
        let prev = get().license
        if (!prev) return
        const stored = await storedLicense()
        if (KEY_STAYS) {
          // Storage is the key's only record: what it holds now is the key.
          if (!stored) return set({ license: null, state: derive(null, get().trialStartedAt) })
          prev = stored
        } else if (stored?.key === prev.key) prev = stored
        if (!force && !needsCheck(prev, Date.now())) {
          set({ license: prev, state: derive(prev, get().trialStartedAt) })
          return
        }
        let next: License
        if (!prev.activationId) {
          // A key that arrived through sync, or one this computer was removed from: take a place.
          if (prev.status === 'removed' && !force) return
          const got = await activateHere(prev.key, true)
          if ('problem' in got) {
            if (got.problem === 'network') return
            next = { key: prev.key, status: got.problem === 'ended' ? 'revoked' : got.problem, checkedAt: Date.now() }
          } else next = got
        } else {
          const v = await post('validate', { key: prev.key, activation_id: prev.activationId })
          next = readValidation(v.status, v.body, prev, Date.now())
          if (v.status === 404) {
            // Maybe only this computer was removed in the portal. It then waits for the person to
            // activate it again, so it never takes back a place they just freed.
            const k = await post('validate', { key: prev.key })
            if (readValidation(k.status, k.body, prev, Date.now()).status === 'granted') {
              next = { key: prev.key, status: 'removed', checkedAt: Date.now() }
            }
          }
        }
        if (KEY_STAYS && !(await keptHere(prev.key))) {
          // Removed or replaced while Polar was answering: that stands.
          const now = (await storedLicense()) ?? null
          return set({ license: now, state: derive(now, get().trialStartedAt) })
        }
        set({ license: next, state: derive(next, get().trialStartedAt) })
        await saveLicense(next)
        // A key that arrived from the thanks page or another computer finishes the purchase too.
        if (next.status === 'granted' && get().checkoutAt) {
          set({ checkoutAt: null })
          void chrome.storage.local.remove(CHECKOUT_KEY).catch(() => {})
        }
      })
    } finally {
      set({ busy: false })
    }
  },

  remove: async () => {
    const prev = get().license
    if (!IS_EXTENSION) return
    // Firefox: giving this computer's place back sends the key once more, so it needs the OK too (no
    // prompt while that stands). Declined, the key still goes; its place is freed in the portal.
    const consent = consentApplies() && prev?.activationId ? askConsent(KEY_CHECK) : null
    set({ busy: true, note: null })
    try {
      const allowed = consent ? await consent : true
      // Gone from storage before Polar answers, so a check in another tab, or a tab closed meanwhile,
      // can't leave it behind.
      if (KEY_STAYS) await saveLicense(null)
      if (prev?.activationId) await post('deactivate', { key: prev.key, activation_id: prev.activationId })
      if (!allowed) set({ note: NOTES.placeTaken })
      set({ license: null, state: derive(null, get().trialStartedAt) })
      await saveLicense(null)
      set({ sub: null })
      await chrome.storage.sync.remove([KEY, SUB_KEY])
    } finally {
      set({ busy: false })
    }
  },

  startTrial: async () => {
    // The trial syncs, so starting one under the pro lock would also use it up on every other computer.
    if (!IS_EXTENSION || get().trialStartedAt || lockPro) return
    const startedAt = Date.now()
    set({ trialStartedAt: startedAt, trialAuto: false, state: derive(get().license, startedAt) })
    await chrome.storage.sync.set({ [TRIAL]: { startedAt } })
  },

  seeBoard: (rootDateAdded) => {
    if (!IS_EXTENSION || get().early) return
    if (!isEarlyUser({ installedAt: installedAt(visit.firstSeen, rootDateAdded) })) return
    set({ early: true })
    void chrome.storage.sync.set({ [EARLY_KEY]: { from: 'board', at: Date.now() } }).catch(() => {})
  },

  decideTodo: async (hasLists) => {
    if (!IS_EXTENSION || !get().ready || !get().early || get().earlyTodo !== null) return
    try {
      // Read everything: another computer may have decided already, and a list's items may sit in
      // sync storage while its marker bookmark hasn't arrived on this computer yet.
      const all = await chrome.storage.sync.get(null)
      const d = decideEarlyTodo({ stored: all[EARLY_TODO_KEY], hasLists, syncKeys: Object.keys(all) })
      set({ earlyTodo: d.keep })
      if (d.write) await chrome.storage.sync.set({ [EARLY_TODO_KEY]: { keep: d.keep, at: Date.now() } })
    } catch {
      // Storage unreadable: stay undecided and try again on the next new tab.
    }
  },
}))

function readAt(v: unknown): number | null {
  const at = (v as { at?: unknown } | undefined)?.at
  return typeof at === 'number' && at > 0 ? at : null
}

/** The checkout marker says Pro for life (0.9.2). */
function readLifetime(v: unknown): boolean {
  return readAt(v) !== null && (v as { lifetime?: unknown }).lifetime === true
}

/** ...at the founding offer (0.9.4). */
function readOffer(v: unknown): boolean {
  return readLifetime(v) && (v as { offer?: unknown }).offer === true
}

/** A plan saved by this or another computer; anything malformed counts as none. */
function readStoredSub(v: unknown): ProSub | null {
  if (!v || typeof v !== 'object') return null
  const s = v as ProSub
  return typeof s.at === 'number' ? s : null
}

function readKey(v: unknown): string | null {
  const key = (v as { key?: unknown } | undefined)?.key
  return typeof key === 'string' ? cleanKey(key) : null
}

/** The license this computer holds for the synced key: its own record when it matches. */
function forKey(key: string | null, local: License | undefined): License | null {
  if (!key) return null
  return local && local.key === key ? local : { key }
}

/** Outside the extension (vite preview), localStorage picks the state to look at. */
function preview(): void {
  let p: string | null = null
  try {
    p = localStorage.getItem(PREVIEW)
  } catch {
    // blocked storage: plain free
  }
  const now = Date.now()
  const pro = p === 'pro' || p === 'pro-early' || p === 'pro-lifetime'
  const license: License | null = pro
    ? { key: 'SB-PREVIEW-0000', status: 'granted', checkedAt: now, okAt: now, email: 'you@example.com', since: now - 3 * 86_400_000 }
    : null
  const sub: ProSub | null = !pro
    ? null
    : p === 'pro-lifetime'
      ? { amount: 1900, currency: 'usd', lifetime: true, startedAt: now - 3 * 86_400_000, at: now }
      : { amount: 299, currency: 'usd', interval: 'year', periodEnd: now + 362 * 86_400_000, at: now }
  const trialAuto = p === 'auto-trial'
  const trialStartedAt = p === 'trial' || trialAuto ? now - 5 * 86_400_000 : null
  const checkoutAt = p === 'checkout' ? now - 60_000 : null
  const early = p === 'early' || p === 'early-todo' || p === 'pro-early'
  usePro.setState({ ready: true, early, earlyTodo: early ? p === 'early-todo' : null, license, sub, checkoutAt, trialStartedAt, trialAuto, state: derive(license, trialStartedAt) })
}

/** School mode: the board calls this with the pro lock each time the policy answers (settled, 0.9.6). */
export function setProLock(on: boolean): void {
  if (on === lockPro) return
  lockPro = on
  const s = usePro.getState()
  usePro.setState({ state: derive(s.license, s.trialStartedAt) })
}

/**
 * Every buy button (0.9.1): remembers the checkout for Settings' finishing steps and opens it,
 * labelled with the button, the plan and the version (checkoutUrl). An unpacked build has no
 * update_url in its manifest, so test and development checkouts carry a dev label. `lifetime`
 * (0.9.2) opens the Pro for life checkout instead of the yearly one. `offer` (0.9.4) opens Pro for
 * life at the founding offer while the founding price lasts (the public lifetime link after it: $19, then $29 from 1 Jan 2027); it counts as a
 * Pro for life checkout, so Back to checkout opens the offer again.
 */
export function openCheckout(surface: CheckoutSurface, opts: { lifetime?: boolean; offer?: boolean } = {}): void {
  const s = usePro.getState()
  const now = Date.now()
  const lifetime = !!opts.lifetime || !!opts.offer
  const offer = !!opts.offer && now <= FOUNDING_ENDS
  s.markCheckout(lifetime, offer)
  const manifest = IS_EXTENSION ? chrome.runtime.getManifest() : null
  const from: CheckoutFrom = {
    surface,
    plan: checkoutPlan(s.state, s.trialAuto),
    version: manifest?.version,
    dev: manifest ? isDevBuild() : true,
    ...(IS_FIREFOX ? { firefox: true } : {}),
  }
  const url = (f?: CheckoutFrom) => (offer ? lifetimeOfferUrl(f) : lifetime ? lifetimeCheckoutUrl(f, now) : checkoutUrl(s.early, now, f))
  if (!IS_FIREFOX) return void openInNewTab(url(from), true)
  // Firefox: the labels are interaction data, so they go along only with the person's OK on record
  // (dataConsent.ts, never asked for here: no prompt between someone and the checkout). Without it, the plain link.
  void hasConsent(FEEDBACK).then((ok) => openInNewTab(url(ok ? from : undefined), true))
}

let started = false
/**
 * Trial changes this tab has seen (0.9.2). The service worker starts the reverse trial while the
 * first tab after install is loading; a change that lands while that tab's first read is out wins
 * over the read.
 */
let trialChanges = 0

/** Call once per new tab: reads the stored state, follows other tabs and computers, checks the key when due. */
export function initPro(): void {
  if (started) return
  started = true
  if (!IS_EXTENSION) return preview()
  void (async () => {
    try {
      const seen = trialChanges
      // The lock comes with the stored state, so a trial never shows as Pro under it, even for a moment.
      // 0.9.6: the settled answer, so a slow managed storage can't let one through.
      const [sync, local, locks] = await Promise.all([
        chrome.storage.sync.get([KEY, TRIAL, EARLY_KEY, EARLY_TODO_KEY, SUB_KEY, REF_KEYS.friend, REF_KEYS.status, REF_KEYS.paid]),
        chrome.storage.local.get([LICENSE, CHECKOUT_KEY]),
        readLocksSettled(),
      ])
      lockPro = locks.pro
      ref = { friend: readFriend(sync[REF_KEYS.friend]), status: readStoredStatus(sync[REF_KEYS.status]), paid: readSpans(sync[REF_KEYS.paid]) }
      const held = local[LICENSE] as License | undefined
      // A key kept on this computer only (sync storage was full when it was added) still counts.
      const license = forKey(KEY_STAYS ? held?.key ?? null : readKey(sync[KEY]) ?? (held?.localOnly ? held.key : null), held)
      // A trial change that landed during the read is newer than what the read found.
      const current = usePro.getState()
      const fresh = trialChanges === seen
      const trial = readTrial(sync[TRIAL])
      const trialStartedAt = fresh ? trial?.startedAt ?? null : current.trialStartedAt
      usePro.setState({
        ready: true,
        early: current.early || !!sync[EARLY_KEY],
        earlyTodo: readEarlyTodo(sync[EARLY_TODO_KEY]),
        license,
        trialStartedAt,
        trialAuto: fresh ? !!trial?.auto : current.trialAuto,
        state: derive(license, trialStartedAt),
        sub: readStoredSub(sync[SUB_KEY]),
        checkoutAt: readAt(local[CHECKOUT_KEY]),
        checkoutLifetime: readLifetime(local[CHECKOUT_KEY]),
        checkoutOffer: readOffer(local[CHECKOUT_KEY]),
      })
      if (needsCheck(license, Date.now())) setTimeout(() => void usePro.getState().check(), 3000)
    } catch {
      usePro.setState({ ready: true })
    }
  })()

  chrome.storage.onChanged.addListener((changes, area) => {
    const s = usePro.getState()
    if (area === 'local' && CHECKOUT_KEY in changes) {
      const v = changes[CHECKOUT_KEY].newValue
      usePro.setState({ checkoutAt: readAt(v), checkoutLifetime: readLifetime(v), checkoutOffer: readOffer(v) })
    }
    if (area === 'local' && LICENSE in changes) {
      // Another tab on this computer checked the key.
      const l = changes[LICENSE].newValue as License | undefined
      if (KEY_STAYS) {
        // Also how a key added or removed in another tab arrives. One without a status is still being
        // activated (activateHere keeps its place first), and says nothing yet.
        if (!l || l.status) usePro.setState({ license: l ?? null, state: derive(l ?? null, s.trialStartedAt) })
        return
      }
      if (l && s.license && l.key === s.license.key) usePro.setState({ license: l, state: derive(l, s.trialStartedAt) })
      return
    }
    if (area !== 'sync') return
    if (REF_KEYS.friend in changes || REF_KEYS.status in changes || REF_KEYS.paid in changes) {
      // Months from friends changed (a claim, a success, the server's answer, paid time).
      if (REF_KEYS.friend in changes) ref = { ...ref, friend: readFriend(changes[REF_KEYS.friend].newValue) }
      if (REF_KEYS.status in changes) ref = { ...ref, status: readStoredStatus(changes[REF_KEYS.status].newValue) }
      if (REF_KEYS.paid in changes) ref = { ...ref, paid: readSpans(changes[REF_KEYS.paid].newValue) }
      const now = usePro.getState()
      usePro.setState({ state: derive(now.license, now.trialStartedAt) })
    }
    if (EARLY_KEY in changes && changes[EARLY_KEY].newValue) usePro.setState({ early: true })
    if (EARLY_TODO_KEY in changes) usePro.setState({ earlyTodo: readEarlyTodo(changes[EARLY_TODO_KEY].newValue) })
    if (SUB_KEY in changes) usePro.setState({ sub: readStoredSub(changes[SUB_KEY].newValue) })
    if (TRIAL in changes) {
      trialChanges++
      const { oldValue, newValue } = changes[TRIAL]
      // 0.9.2: a trial that started by itself on a computer sync hadn't reached yet gives way to the
      // older one it overwrote. This tab keeps the older one; writing it back tells the rest.
      const restore = olderTrialWins(oldValue, newValue)
      if (restore) void chrome.storage.sync.set({ [TRIAL]: oldValue }).catch(() => {})
      const trial = readTrial(restore ? oldValue : newValue)
      const trialStartedAt = trial?.startedAt ?? null
      usePro.setState({ trialStartedAt, trialAuto: !!trial?.auto, state: derive(usePro.getState().license, trialStartedAt) })
    }
    if (KEY in changes && !KEY_STAYS) {
      const key = readKey(changes[KEY].newValue)
      if (key === (s.license?.key ?? null)) return
      void (async () => {
        // Another computer (or tab) added or removed the key. A removed key also frees this computer's place.
        const local = await storedLicense()
        if (!key && local?.activationId) {
          void post('deactivate', { key: local.key, activation_id: local.activationId })
          await saveLicense(null)
        }
        const license = forKey(key, local)
        usePro.setState({ license, state: derive(license, usePro.getState().trialStartedAt) })
        if (license && !license.activationId) void usePro.getState().check()
      })()
    }
  })
}
