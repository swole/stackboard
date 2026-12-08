import { readLocks } from './company'
import { readTrial } from './proPlan'
import { rootTitles } from './bookmarks'
import {
  REF_API,
  REF_KEYS,
  REF_ORIGIN,
  claimRefusal,
  cleanName,
  makeSecret,
  profileInstalledAt,
  readCode,
  readFriend,
  readSecret,
  readStoredStatus,
  serverTime,
  type ClaimResult,
  type RefFriend,
} from './refPlan'

// Give Pro, get Pro, service-worker side: getstackboard.com/r/<code> hands the code over (it can
// reach the extension because the manifest lists the site under externally_connectable). Only that
// page, in a top frame of a tab, is heard; the page may ask whether Stackboard is here and hand over
// a code with the first name from its link. A profile new to Stackboard (refPlan claimRefusal) joins
// the link through the server and runs on the standard 14-day trial (started here if the install
// didn't start it); the 6 months come on the friend's third day (lib/referral.ts countDay).

const PAGE_RE = /^https:\/\/getstackboard\.com\/r\/[^/?#]+\/?(?:[?#]|$)/
/** One claim per page every couple of seconds: a stuck page can't flood the server. */
const GAP_MS = 2000
/** How long a claim waits for the company's policy, which can switch all of this off. */
const POLICY_WAIT_MS = 3000
const TIMEOUT_MS = 10_000

// Keep in sync with TRIAL in src/lib/pro.ts, EARLY_KEY in pro.ts and the keys in background.ts.
const TRIAL_KEY = 'proTrial'
const PRO_KEY = 'proKey'
const EARLY_KEY = 'proEarly'
const FRESH_KEY = 'stackboardFresh'
const REVEAL_KEY = 'stackboardReveal'

let lastAt = 0

type Reply = (r: unknown) => void

/** The Stackboard bookmarks folder's creation, which syncs with the bookmarks: the profile's first install. */
async function rootDateAdded(): Promise<number | null> {
  try {
    const hits = (await Promise.all(rootTitles.map((title) => chrome.bookmarks.search({ title })))).flat()
    const dates = hits.filter((n) => !n.url && typeof n.dateAdded === 'number').map((n) => n.dateAdded as number)
    return dates.length ? Math.min(...dates) : null
  } catch {
    return null
  }
}

function stamp(v: unknown): number | null {
  return typeof v === 'number' && v > 0 ? v : null
}

export interface ClaimAnswer {
  ok: boolean
  result: ClaimResult
}

/** The claim: who may, then the server, then the claim kept for every computer of the profile. */
export async function claim(rawCode: unknown, rawName: unknown, now = Date.now()): Promise<ClaimAnswer> {
  const code = readCode(rawCode)
  const name = cleanName(rawName)
  const [locks, sync, local, root] = await Promise.all([
    readLocks({ waitMs: POLICY_WAIT_MS }),
    chrome.storage.sync.get([TRIAL_KEY, PRO_KEY, EARLY_KEY, REF_KEYS.friend, REF_KEYS.status, REF_KEYS.secret]),
    chrome.storage.local.get([FRESH_KEY, REVEAL_KEY]),
    rootDateAdded(),
  ])
  const refusal = claimRefusal({
    code,
    lockPro: locks.pro,
    now,
    installedAt: profileInstalledAt([readTrial(sync[TRIAL_KEY])?.startedAt, root, stamp(local[FRESH_KEY]), stamp(local[REVEAL_KEY])]),
    early: !!sync[EARLY_KEY],
    claimed: !!readFriend(sync[REF_KEYS.friend]),
    ownCode: readStoredStatus(sync[REF_KEYS.status])?.code ?? null,
  })
  if (refusal || !code) return { ok: false, result: refusal ?? 'invalid' }
  let secret = readSecret(sync[REF_KEYS.secret])
  if (!secret) {
    secret = makeSecret(crypto.getRandomValues(new Uint8Array(16)))
    await chrome.storage.sync.set({ [REF_KEYS.secret]: secret })
  }
  let status = 0
  let body: Record<string, unknown> = {}
  try {
    const r = await fetch(REF_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join', code, secret }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    status = r.status
    body = ((await r.json().catch(() => null)) ?? {}) as Record<string, unknown>
  } catch {
    return { ok: false, result: 'error' }
  }
  if (status === 200 && typeof body.at === 'number') {
    const friend: RefFriend = { code, name, at: serverTime(body.at, now) }
    // Pro starts at once with the standard trial: an install starts it by itself (background.ts),
    // and a profile with neither a trial nor a key gets one here, as the invite page promised.
    const trial = sync[TRIAL_KEY] == null && sync[PRO_KEY] == null ? { [TRIAL_KEY]: { startedAt: now, auto: true } } : {}
    await chrome.storage.sync.set({ [REF_KEYS.friend]: friend, ...trial })
    return { ok: true, result: 'joined' }
  }
  const reason = body.reason
  if (reason === 'invalid' || reason === 'own' || reason === 'claimed') return { ok: false, result: reason }
  if (status === 429) return { ok: false, result: 'busy' }
  if (reason === 'off') return { ok: false, result: 'off' }
  return { ok: false, result: 'error' }
}

/** chrome.runtime.onMessageExternal: the landing page's ping and its code. */
export function onRefMessage(msg: unknown, sender: chrome.runtime.MessageSender, reply: Reply): boolean | undefined {
  if (sender.origin !== REF_ORIGIN || !PAGE_RE.test(sender.url ?? '')) return undefined
  if (!sender.tab || sender.frameId !== 0) return undefined
  const m = (msg ?? {}) as { type?: unknown; code?: unknown; name?: unknown }
  if (m.type === 'ping') {
    reply({ ok: true, version: chrome.runtime.getManifest().version })
    return undefined
  }
  if (m.type !== 'ref-code') return undefined
  const now = Date.now()
  if (now - lastAt < GAP_MS) {
    reply({ ok: false, result: 'busy' })
    return undefined
  }
  lastAt = now
  claim(m.code, m.name).then(reply, () => reply({ ok: false, result: 'error' }))
  return true
}

/** On install, a landing page left open in another tab loads again, so it can hand its code over. */
export async function reloadRefPages(): Promise<void> {
  const tabs = await chrome.tabs.query({ url: `${REF_ORIGIN}/r/*` })
  for (const t of tabs) if (typeof t.id === 'number') await chrome.tabs.reload(t.id).catch(() => {})
}
