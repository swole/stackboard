import { OFFLINE_GRACE_MS, shortDate } from './proPlan'

// Give Pro, get Pro (referrals): who gets what, and what the section and the cards say. Pure: no
// chrome.*, no DOM, so tests/unit.test.ts covers every rule. Storage and the server calls live in
// lib/referral.ts, the hand-off from the landing page in lib/refHandoff.ts (service worker), and
// the server in site/api/ref.js with its rules in site/api/_lib/ref.js.
//
// The rules (6 Dec 2026; pass 2, 7 Dec):
// - Anyone outside the company's pro lock can share a link, getstackboard.com/r/<code>. A friend
//   new to Stackboard (first seen on their Chrome profile under 7 days ago) claims it through the
//   landing page and runs on the standard 14-day trial meanwhile.
// - Once that friend opens a Stackboard new tab on 3 different days within 30 days of claiming (48
//   hours at least), the server counts it: the friend's 6 months start then, and the person who
//   shared gets 6 months too. The reward is for use, so the Web Store's rule on incentivized
//   installs stays clear. Each friend counted adds 6 months after the later of that day and the
//   current end, for up to 12 a link (6 years).
// - Months from friends wait while a paid key runs and start when it ends or pauses.
// - Pro from friends switches on what the trial does. AI tidy and AI pick stay with a paid key.
// - The server's Blob allowance is small (site/api/_lib/ref.js), so the extension asks only when it
//   has a reason: a link is checked at the first new tab 1, 3, 7, 14, 21 and 35 days after it was
//   last shared (Copy, a share button, or copying it by hand), and when Give Pro, get Pro opens, at
//   most hourly. A link never shared is never checked, and a friend never checks: their 6 months
//   come in the answer on their third day and are kept here.
// - Never under the company's pro lock, and never tied to a rating or a review.

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

export const REF_ORIGIN = 'https://getstackboard.com'
export const REF_API = `${REF_ORIGIN}/api/ref`
export const REF_PAGE = `${REF_ORIGIN}/r/`
/** The store listing a friend lands on, labelled so the store's numbers show referral installs. */
export const REF_STORE_URL = 'https://chromewebstore.google.com/detail/bgcedhchngcopaefchpkbhioagknnpma?utm_source=referral&utm_campaign=give-get'

/** Sync storage, shared by every computer on the Chrome profile. */
export const REF_KEYS = {
  /** 128 random bits, base64url: what the server knows this profile by (it keeps only a hash). */
  secret: 'refSecret',
  /** RefFriend: the link this profile claimed (the service worker writes it), and its third day's answer. */
  friend: 'refFriend',
  /** RefDays: the days this friend opened Stackboard, and when the third day's call was done. */
  days: 'refDays',
  /** RefStatus: this profile's own link and the server's last word on it. */
  status: 'refStatus',
  /** { at }: the last time this profile shared its link; the background checks count from it. */
  shared: 'refShared',
  /** { spans }: when a paid key was on, so months from friends wait for it. */
  paid: 'refPaid',
  /** RefSeen: what the cards have already told this person. */
  seen: 'refSeen',
} as const

export const REF_MONTHS = 6
/** "6 months": 183 days, the same on the server (SPAN_MS in site/api/_lib/ref.js). */
export const REF_SPAN_MS = 183 * DAY
/** Successes one link can earn: 12, which is 6 years of Pro. */
export const REF_CAP = 12
/** A friend is new while Stackboard first arrived on their Chrome profile under this long ago. */
export const REF_NEW_MS = 7 * DAY
/** A friend counts after opening a new tab on this many different days... */
export const REF_DAYS = 3
/** ...within this long of claiming. */
export const REF_WINDOW_MS = 30 * DAY
/** The server counts a friend no sooner than this after the claim. */
export const REF_MIN_WAIT_MS = 48 * HOUR
/** A shared link is checked at the first new tab on or after each of these days since the last share. */
export const REF_POLL_DAYS: readonly number[] = [1, 3, 7, 14, 21, 35]
/** Opening Give Pro, get Pro checks a shared link at most this often. */
export const REF_OPEN_GAP_MS = HOUR
/** After a call that got no answer, this computer waits this long before the next try. */
export const REF_RETRY_MS = HOUR

// ---------- Codes, secrets, names and links ----------

/** Crockford's base32 in lower case: no i, l, o or u, so a code read aloud or retyped survives. */
const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz'
export const CODE_LENGTH = 8

/** A link's code as typed or pasted: lower case, with i and l read as 1 and o as 0; null when it can't be one. */
export function readCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const s = raw.trim().toLowerCase().replace(/[il]/g, '1').replace(/o/g, '0')
  return s.length === CODE_LENGTH && [...s].every((c) => ALPHABET.includes(c)) ? s : null
}

/** 16 random bytes as base64url: 22 characters. */
export function makeSecret(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes.slice(0, 16)) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function readSecret(raw: unknown): string | null {
  return typeof raw === 'string' && /^[A-Za-z0-9_-]{22}$/.test(raw) ? raw : null
}

export const NAME_MAX = 24

/** A first name a link may carry (#n=Sam): letters, digits, spaces, dots, apostrophes and hyphens, at most 24. */
export function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const s = raw.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim()
  return Array.from(s).slice(0, NAME_MAX).join('').trim()
}

/** The link to share. The name rides in the fragment, which the browser never sends to a server. */
export function refLink(code: string, name = ''): string {
  const n = cleanName(name)
  return `${REF_PAGE}${code}${n ? `#n=${encodeURIComponent(n)}` : ''}`
}

/** The name in a link's fragment, as the landing page reads it; '' when there's none. */
export function nameFromHash(hash: string): string {
  const m = /(?:^#|&)n=([^&]*)/.exec(hash)
  if (!m) return ''
  try {
    return cleanName(decodeURIComponent(m[1].replace(/\+/g, ' ')))
  } catch {
    return ''
  }
}

// ---------- Sharing ----------

export const SHARE_TEXT = "I keep my bookmarks on my new tab with Stackboard. Here's 6 months of Pro on me:"
export const SHARE_SUBJECT = '6 months of Stackboard Pro, on me'

export type ShareTarget = 'email' | 'whatsapp' | 'x' | 'linkedin' | 'telegram'
export const SHARE_TARGETS: readonly { key: ShareTarget; label: string }[] = [
  { key: 'email', label: 'Email' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'x', label: 'X' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'telegram', label: 'Telegram' },
]

/** Each app's own share address, with the text and the link filled in. */
export function shareUrl(target: ShareTarget, link: string): string {
  const e = encodeURIComponent
  switch (target) {
    case 'email':
      return `mailto:?subject=${e(SHARE_SUBJECT)}&body=${e(`${SHARE_TEXT} ${link}`)}`
    case 'whatsapp':
      return `https://wa.me/?text=${e(`${SHARE_TEXT} ${link}`)}`
    case 'x':
      return `https://x.com/intent/post?text=${e(SHARE_TEXT)}&url=${e(link)}`
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${e(link)}`
    case 'telegram':
      return `https://t.me/share/url?url=${e(link)}&text=${e(SHARE_TEXT)}`
  }
}

// ---------- The friend's claim ----------

/** sync refFriend: the link this profile claimed. `at`: the server's join time; `wonAt`: when its 6 months started. */
export interface RefFriend {
  code: string
  name: string
  at: number
  wonAt?: number
}

export function readFriend(v: unknown): RefFriend | null {
  const f = v as Partial<RefFriend> | null | undefined
  const code = readCode(f?.code)
  if (!code || typeof f?.at !== 'number' || !(f.at > 0)) return null
  const friend: RefFriend = { code, name: cleanName(f.name), at: f.at }
  return typeof f.wonAt === 'number' && f.wonAt > 0 ? { ...friend, wonAt: f.wonAt } : friend
}

/** What the landing page hears back. */
export type ClaimRefusal = 'locked' | 'invalid' | 'own' | 'claimed' | 'not-new'
export type ClaimResult = 'joined' | ClaimRefusal | 'busy' | 'off' | 'error'

/**
 * When Stackboard first arrived on this Chrome profile: the earliest signal there is (the trial's
 * start, the Stackboard bookmarks folder's creation, this computer's install mark); null with none.
 */
export function profileInstalledAt(signals: readonly (number | null | undefined)[]): number | null {
  const known = signals.filter((t): t is number => typeof t === 'number' && t > 0)
  return known.length ? Math.min(...known) : null
}

/**
 * Whether this profile may claim `code`: null to go ahead, else why not. `installedAt` null means no
 * signal at all yet, which only a brand-new install has. `early` is the pre-Pro mark (proEarly).
 */
export function claimRefusal(p: {
  code: string | null
  lockPro: boolean
  now: number
  installedAt: number | null
  early: boolean
  claimed: boolean
  ownCode: string | null
}): ClaimRefusal | null {
  if (p.lockPro) return 'locked'
  if (!p.code) return 'invalid'
  if (p.ownCode === p.code) return 'own'
  if (p.claimed) return 'claimed'
  if (p.early || (p.installedAt !== null && p.now - p.installedAt >= REF_NEW_MS)) return 'not-new'
  return null
}

/** A time the server sent (the join, the third day): kept unless the two clocks disagree by more than a day. */
export function serverTime(at: unknown, now: number): number {
  return typeof at === 'number' && Number.isFinite(at) && Math.abs(at - now) <= DAY ? at : now
}

// ---------- The friend's three days ----------

/** sync refDays: the local days this friend opened Stackboard (3 at most), and when the third day's call was done. */
export interface RefDays {
  days: string[]
  settledAt?: number
}

export function readDays(v: unknown): RefDays {
  const d = v as Partial<RefDays> | null | undefined
  const days = Array.isArray(d?.days) ? d.days.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)).slice(0, REF_DAYS) : []
  return typeof d?.settledAt === 'number' && d.settledAt > 0 ? { days, settledAt: d.settledAt } : { days }
}

/** "2026-12-06" on this computer's clock. */
export function localDay(at: number): string {
  const d = new Date(at)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Today, to add to the friend's days; null once 30 days have passed, today is in, or 3 are in. */
export function dayToNote(p: { friend: RefFriend; days: RefDays; now: number }): string | null {
  if (p.friend.wonAt || p.days.settledAt || p.days.days.length >= REF_DAYS) return null
  if (p.now < p.friend.at - DAY || p.now - p.friend.at > REF_WINDOW_MS) return null
  const today = localDay(p.now)
  return p.days.days.includes(today) ? null : today
}

/** The third day's call is due: 3 days counted, 48 hours since the claim, and no answer kept yet. */
export function settleDue(p: { friend: RefFriend; days: RefDays; now: number }): boolean {
  if (p.friend.wonAt || p.days.settledAt) return false
  return p.days.days.length >= REF_DAYS && p.now - p.friend.at >= REF_MIN_WAIT_MS
}

/** This new tab makes the third day's call: it's due, and no call got lost in the last hour. */
export function activateDue(p: { friend: RefFriend; days: RefDays; now: number; triedAt: number | null }): boolean {
  return settleDue(p) && !waitingAfterMiss(p.now, p.triedAt)
}

// ---------- The server's answer ----------

/** sync refStatus: this profile's own link, and the server's last word on it (checkedAt 0: not asked yet). */
export interface RefStatus {
  /** This profile's own link, once made. */
  code: string | null
  /** Friends who claimed it. */
  joined: number
  /** When each friend it counted started their 6 months, earliest first (12 at most). */
  wins: number[]
  checkedAt: number
}

function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null
}

function count(v: unknown): number {
  return typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : 0
}

function times(v: unknown): number[] {
  return Array.isArray(v) ? v.map(num).filter((t): t is number => t !== null).sort((a, b) => a - b).slice(0, REF_CAP) : []
}

/** The server's status answer as kept: null when it isn't one. */
export function readStatus(body: unknown, now: number): RefStatus | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Record<string, unknown>
  if (!('joined' in b) && !('code' in b)) return null
  const wins = times(b.wins)
  return { code: readCode(b.code), joined: Math.max(count(b.joined), wins.length), wins, checkedAt: now }
}

/** A status kept by this or another computer; anything malformed counts as none. */
export function readStoredStatus(v: unknown): RefStatus | null {
  const s = v as Partial<RefStatus> | null | undefined
  const checkedAt = typeof s?.checkedAt === 'number' && Number.isFinite(s.checkedAt) && s.checkedAt >= 0 ? s.checkedAt : null
  return checkedAt === null ? null : readStatus(s, checkedAt)
}

/** sync refShared: when this profile last shared its link; null when it never has. */
export function readShared(v: unknown): number | null {
  return num((v as { at?: unknown } | null | undefined)?.at)
}

/** A share worth writing down: the first, or an hour after the last one kept. */
export function shareToNote(prev: number | null, now: number): boolean {
  return !prev || now < prev || now - prev >= HOUR
}

/** The latest check point at or before `now`: the last share plus 1, 3, 7, 14, 21 or 35 days. */
export function lastPollPoint(sharedAt: number | null, now: number): number | null {
  if (!sharedAt) return null
  let last: number | null = null
  for (const d of REF_POLL_DAYS) if (sharedAt + d * DAY <= now) last = sharedAt + d * DAY
  return last
}

function waitingAfterMiss(now: number, triedAt: number | null): boolean {
  return !!triedAt && now >= triedAt && now - triedAt < REF_RETRY_MS
}

/**
 * A new tab's check: once for each check point since the last share, so a link shared once is
 * checked 6 times over 35 days and a link never shared never is. A check kept with a time more
 * than a day ahead (another computer's clock) counts as old. An hour after a call that got no answer.
 */
export function statusDue(p: { sharedAt: number | null; checkedAt: number; now: number; triedAt: number | null }): boolean {
  if (waitingAfterMiss(p.now, p.triedAt)) return false
  const point = lastPollPoint(p.sharedAt, p.now)
  return point !== null && (p.checkedAt < point || p.checkedAt > p.now + DAY)
}

/** Opening Give Pro, get Pro: a link that has been shared is checked, at most once an hour. */
export function openCheckDue(p: { sharedAt: number | null; checkedAt: number; now: number; triedAt: number | null }): boolean {
  if (!p.sharedAt || waitingAfterMiss(p.now, p.triedAt)) return false
  return p.now - p.checkedAt >= REF_OPEN_GAP_MS || p.checkedAt > p.now + DAY
}

// ---------- How long Pro from friends runs ----------

/** A time a paid key was on, [from, to]; the last one may still be going. */
export type Span = [number, number]

/** A span closer to the last than this continues it: a paid key that answered two weeks apart was on throughout. */
export const PAID_GAP_MS = OFFLINE_GRACE_MS + DAY
export const PAID_SPANS_MAX = 24

export function readSpans(v: unknown): Span[] {
  const spans = (v as { spans?: unknown } | null | undefined)?.spans
  if (!Array.isArray(spans)) return []
  return spans
    .filter((s): s is Span => Array.isArray(s) && s.length === 2 && num(s[0]) !== null && num(s[1]) !== null && s[1] >= s[0])
    .map((s) => [s[0], s[1]] as Span)
    .slice(-PAID_SPANS_MAX)
}

/**
 * The paid spans after this new tab: a paid key on now stretches the last span to now (at most once
 * a day) or starts a new one. Null when there's nothing to write.
 */
export function notePaid(spans: Span[], now: number, paidNow: boolean): Span[] | null {
  if (!paidNow) return null
  const last = spans[spans.length - 1]
  if (last && now >= last[1] && now - last[1] <= PAID_GAP_MS) {
    if (now - last[1] < DAY) return null
    return [...spans.slice(0, -1), [last[0], now]]
  }
  if (last && now < last[1]) return null
  return [...spans, [now, now] as Span].slice(-PAID_SPANS_MAX)
}

function merged(spans: Span[]): Span[] {
  const out: Span[] = []
  for (const [s, e] of [...spans].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1]
    if (last && s <= last[1]) last[1] = Math.max(last[1], e)
    else out.push([s, e])
  }
  return out
}

/**
 * When Pro from friends runs out: each event (this profile's own third day as a friend, then every
 * friend its link counted) adds REF_SPAN_MS after the later of the event and the current end, and
 * paid spans stop the clock. 0 with no events.
 */
export function chainEnd(events: readonly number[], paid: readonly Span[] = []): number {
  const spans = merged([...paid])
  let end = 0
  for (const t of [...events].sort((a, b) => a - b)) {
    let cursor = Math.max(t, end)
    let left = REF_SPAN_MS
    for (const [s, e] of spans) {
      if (e <= cursor) continue
      if (s >= cursor + left) break
      if (s > cursor) left -= s - cursor
      cursor = e
    }
    end = cursor + left
  }
  return end
}

/** What counts: this profile's own 6 months as a friend (from its third day), then each friend its link counted, the first 12. */
export function refEvents(p: { friend: RefFriend | null; status: RefStatus | null }): number[] {
  const wins = (p.status?.wins ?? []).slice(0, REF_CAP)
  return [...(p.friend?.wonAt ? [p.friend.wonAt] : []), ...wins].sort((a, b) => a - b)
}

export interface RefView {
  /** When Pro from friends ends, while it runs; null when nothing is earned or it has ended. */
  until: number | null
}

/** Pro from friends at `now`, from what's stored. The dates are fixed once earned, so no check keeps them alive. */
export function refView(p: { friend: RefFriend | null; status: RefStatus | null; paid: Span[]; now: number }): RefView {
  const events = refEvents(p)
  if (!events.length) return { until: null }
  const end = chainEnd(events, p.paid)
  return { until: end > p.now ? end : null }
}

/** proState's input: the end of Pro from friends, or null. */
export function refUntil(p: { friend: RefFriend | null; status: RefStatus | null; paid: Span[]; now: number }): number | null {
  return refView(p).until
}

/** Months from friends still to come while a paid key runs (the last paid span is still going). */
export function bankedMs(p: { until: number | null; paid: Span[]; now: number }): number {
  const last = p.paid[p.paid.length - 1]
  if (!p.until || !last) return 0
  return Math.max(0, p.until - Math.max(p.now, last[1]))
}

/** "6 months", rounded to whole months of REF_SPAN_MS / 6 (at least 1 when there's any). */
export function monthsWords(ms: number): string {
  const n = ms > 0 ? Math.max(1, Math.round(ms / (REF_SPAN_MS / REF_MONTHS))) : 0
  return `${n} month${n === 1 ? '' : 's'}`
}

// ---------- The cards ----------

/** sync refSeen: what the cards have told this person, on any of their computers. */
export interface RefSeen {
  /** Friends counted that the win card has announced. */
  wins: number
  /** The friend's card on their third day has shown. */
  gift: boolean
  /** The last of the friend's days 1 and 2 that the waiting card has shown. */
  giftDay: number
}

export function readSeen(v: unknown): RefSeen {
  const s = v as Partial<RefSeen> | null | undefined
  return { wins: count(s?.wins), gift: s?.gift === true, giftDay: Math.min(count(s?.giftDay), REF_DAYS) }
}

/** The friend's days so far while their 6 months wait for the third (within 30 days of the claim); null when nothing waits. */
export function giftWaiting(p: { friend: RefFriend | null; days: RefDays; now: number }): number | null {
  if (!p.friend || p.friend.wonAt || p.days.settledAt || p.now - p.friend.at > REF_WINDOW_MS) return null
  return p.days.days.length
}

/** The friend's waiting card: on their first and second day, once each. The day to show, or null. */
export function giftWaitDay(p: { friend: RefFriend | null; days: RefDays; seen: RefSeen; now: number; lockPro: boolean; welcoming: boolean }): number | null {
  if (p.lockPro || p.welcoming) return null
  const day = giftWaiting(p)
  return day !== null && day >= 1 && day < REF_DAYS && p.seen.giftDay < day ? day : null
}

export function giftWaitTitle(name: string): string {
  return `${cleanName(name) || 'A friend'} sent you 6 months of Pro`
}

export function giftDayLabel(day: number): string {
  return `Day ${day} of ${REF_DAYS}`
}

/** `trialOn`: the trial is running, so Pro is already on. From day 3 the server's answer is a new tab away. */
export function giftWaitLine(day: number, trialOn: boolean): string {
  if (day >= REF_DAYS) return 'Your 3 days are done, so the 6 months start on a new tab soon.'
  const left = REF_DAYS - Math.max(0, day)
  return `Use Stackboard on ${left} more day${left === 1 ? '' : 's'} and the 6 months are yours.${trialOn ? ' Your free trial keeps Pro on until then.' : ''}`
}

/** The friend's card on their third day: once, while their 6 months run. */
export function giftWonDue(p: { friend: RefFriend | null; seen: RefSeen; now: number; lockPro: boolean; welcoming: boolean }): boolean {
  return !!p.friend?.wonAt && !p.seen.gift && p.friend.wonAt + REF_SPAN_MS > p.now && !p.lockPro && !p.welcoming
}

/** `banked`: a paid plan is running, so the months wait for it. */
export function giftWonTitle(p: { name: string; until: number | null; banked: boolean }): string {
  const gift = `6 months of Pro are yours, a gift from ${cleanName(p.name) || 'a friend'}`
  return p.banked || !p.until ? `${gift}, saved for when your paid plan ends` : `${gift}, until ${shortDate(p.until)}`
}

export const GIFT_WON_LINE = 'Auto-archive, daily snapshots, to-do lists and more looks are all on.'

/** Friends counted that the person hasn't heard about yet. */
export function newWins(p: { status: RefStatus | null; seen: RefSeen }): number {
  const n = Math.min(p.status?.wins.length ?? 0, REF_CAP)
  return n > p.seen.wins ? n - p.seen.wins : 0
}

/** The win card: for each friend counted, once, while nothing locks Pro. */
export function winCardDue(p: { fresh: number; lockPro: boolean; welcoming: boolean }): boolean {
  return p.fresh > 0 && !p.lockPro && !p.welcoming
}

/**
 * Whether the friends the win card is about to announce added their months to time already running:
 * Pro from friends (earlier friends, or this profile's own 6 months as a friend) still going when the
 * first of them counted. A first win with nothing before it starts fresh.
 */
export function winAddsTime(p: { friend: RefFriend | null; status: RefStatus | null; seenWins: number; paid: Span[] }): boolean {
  const wins = (p.status?.wins ?? []).slice(0, REF_CAP)
  const first = wins[p.seenWins]
  if (first === undefined) return false
  const own = p.friend?.wonAt && p.friend.wonAt < first ? [p.friend.wonAt] : []
  return chainEnd([...own, ...wins.slice(0, p.seenWins)], p.paid) > first
}

/**
 * The win card's line: Pro from friends starting now, more of it on top of time already running,
 * months saved behind a paid plan, or thanks for life.
 */
export function winTitle(p: { count: number; until: number | null; banked: boolean; lifetime: boolean; more: boolean }): string {
  const who = p.count === 1 ? 'A friend you invited is' : `${p.count} friends you invited are`
  if (p.lifetime || !p.until) return `${who} using Stackboard. Thanks for sharing it!`
  const n = p.count * REF_MONTHS
  if (p.banked) return `${who} using Stackboard: ${n} more months of Pro for you, saved for when your paid plan ends`
  if (p.more) return `${who} using Stackboard: ${n} more months of Pro for you, now until ${shortDate(p.until)}`
  return `${who} using Stackboard: ${n} months of Pro for you, until ${shortDate(p.until)}`
}

export const REF_ASK_SHOWS = 2
export const REF_ASK_GAP_MS = 14 * DAY
/** The ask waits until Stackboard is this old here... */
export const REF_ASK_MIN_AGE_MS = 5 * DAY
/** ...and this many new tabs; before day 10 it shows only right after something went well. */
export const REF_ASK_OPENS = 15
export const REF_ASK_ANY_TAB_AGE_MS = 10 * DAY
/** On load it decides after the year card (WRAPPED_CARD_DELAY_MS), so every other card goes first... */
export const REF_ASK_DELAY_MS = 3500
/** ...and after a win it waits for the rating ask and the moment line to take their turn. */
export const REF_ASK_WIN_DELAY_MS = 2500

/** localStorage stackable:refAsk: how many times the ask showed here and when last; shows -1 once answered with Get my link. */
export interface RefAskMarker {
  shows: number
  at: number
}

export function readAskMarker(raw: string | null): RefAskMarker {
  try {
    const v = JSON.parse(raw ?? '') as Partial<RefAskMarker>
    return { shows: Number.isInteger(v?.shows) ? (v.shows as number) : 0, at: num(v?.at) ?? 0 }
  } catch {
    return { shows: 0, at: 0 }
  }
}

/**
 * The ask: on a computer that's had Stackboard 5 days and 15 new tabs, right after something went
 * well ('win': a reveal kept, a tidy applied, a stash), or on any new tab from day 10 ('load'). Twice
 * at most, 14 days apart, never on a day another corner card or the rating ask showed here, never
 * once a link exists, and never under the pro lock.
 */
export function refAskDue(p: {
  trigger: 'load' | 'win'
  now: number
  installedAt: number
  opens: number
  marker: RefAskMarker
  hasLink: boolean
  cornerToday: boolean
  lockPro: boolean
  welcoming: boolean
}): boolean {
  if (p.lockPro || p.hasLink || p.welcoming || p.cornerToday) return false
  if (p.marker.shows < 0 || p.marker.shows >= REF_ASK_SHOWS) return false
  if (p.marker.at && p.now - p.marker.at < REF_ASK_GAP_MS) return false
  const age = p.now - p.installedAt
  if (age < REF_ASK_MIN_AGE_MS || p.opens < REF_ASK_OPENS) return false
  return p.trigger === 'win' || age >= REF_ASK_ANY_TAB_AGE_MS
}

/** localStorage stackable:cornerDay, "2026-12-06 whatsNew,rating": what took the corner here today. */
export function readCornerDay(raw: string | null): { day: string; cards: string[] } {
  const m = /^(\d{4}-\d{2}-\d{2}) ?([\w,]*)$/.exec(raw ?? '')
  return m ? { day: m[1], cards: m[2] ? m[2].split(',').filter(Boolean) : [] } : { day: '', cards: [] }
}

/** The record after `card` showed on `day`; null when it's already in. */
export function noteCornerDay(raw: string | null, day: string, card: string): string | null {
  const r = readCornerDay(raw)
  const cards = r.day === day ? r.cards : []
  if (cards.includes(card)) return null
  return `${day} ${[...cards, card].join(',')}`
}

/** Something other than `except` took the corner (or the rating ask showed) here on `day`. */
export function cornerShownOn(raw: string | null, day: string, except: string): boolean {
  const r = readCornerDay(raw)
  return r.day === day && r.cards.some((c) => c !== except)
}

// ---------- Words ----------

export const REF_COPY = {
  section: 'Give Pro, get Pro',
  headline: 'Give 6 months of Pro. Get 6 months for every friend.',
  steps: ['Share your link', 'Your friend uses Stackboard on 3 different days', 'You both get 6 months of Pro'],
  getLink: 'Get my link',
  making: 'Making your link...',
  copy: 'Copy',
  copied: 'Copied',
  nameLabel: 'Your first name (optional)',
  nameHint: 'Shown to your friend on the invite page. It stays in the link and never reaches our server.',
  joined: 'Friends joined',
  counted: 'Counted',
  until: 'Pro until',
  notYet: 'Not yet',
  forLife: 'For life',
  friendGets: 'What your friend gets',
  lifetime: "You have Pro for life, so this one's all for your friends: each of them gets 6 months of Pro.",
  paid: 'You have a paid plan, so the months you earn wait and start by themselves when it ends.',
  terms:
    'For friends new to Stackboard. When a friend who joined with your link opens Stackboard on 3 different days within 30 days, you each get 6 months of Pro, for up to 12 friends (6 years). Months add up one after another. Pro from friends includes everything in the free trial; AI tidy needs a paid key.',
  noteNetwork: "Couldn't reach Stackboard to make your link. Check your connection and try again.",
  noteBusy: 'Too many links from this connection today. Try again tomorrow.',
  noteOff: 'Give Pro, get Pro is paused right now. Try again later.',
  askTitle: 'Give Pro, get Pro',
  askLine: 'Get 6 months of Pro for every friend you bring. They get 6 months too.',
  notNow: 'Not now',
  nudge: 'Or get Pro free: give a friend 6 months, get 6 months.',
  seePro: "See what's on",
  proCardNote: 'Buying Pro loses nothing: your months from friends pause and carry on when the paid plan ends.',
  shareAgain: 'Share your link',
} as const

/** The Pro card's plan line while Pro from friends runs. */
export function refPlanLine(until: number): string {
  return `Pro from friends, until ${shortDate(until)}`
}

/** The tiles in "What your friend gets": what the trial switches on, AI tidy left out (it needs a paid key). */
export const FRIEND_GETS: readonly { key: string; title: string; line: string }[] = [
  { key: 'archive', title: 'Auto-archive', line: 'Idle tabs save themselves into a dated stack' },
  { key: 'snapshots', title: 'Daily snapshots', line: 'A copy of the board every day, ready to restore' },
  { key: 'cleanup', title: 'Clean up', line: 'Clear out duplicates, unused links and dead links' },
  { key: 'todo', title: 'To-do lists', line: 'Due dates, repeats and a Today list' },
  { key: 'looks', title: 'More looks', line: 'Accent colours, fonts, tile sizes and wallpapers' },
  { key: 'jump', title: 'Jump anywhere', line: 'Ctrl+K to any space, stack or link' },
]
