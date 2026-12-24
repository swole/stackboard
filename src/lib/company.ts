import { IS_EXTENSION } from './bookmarks'
import type { FolderNode } from './importPlan'
import {
  EMPTY_CONFIG,
  NO_LOCKS,
  addDismissed,
  anyLock,
  arrangeOnboarding,
  companyLabel,
  companySpaces,
  isEmptyConfig,
  managedFolderSpace,
  onboardingActive,
  parseDismissed,
  parseLocks,
  parseManagedConfig,
  type ManagedConfig,
} from './managedPlan'
import type { CompanyLocks, StackableTree } from './types'
import { isDevBuild } from './platform'

// Teams (0.8.0): reads the company board from Chrome policy. The rules are in managedPlan.ts.
// Nothing here needs a permission: chrome.storage.managed comes with "storage" plus the
// manifest's managed_schema, and the ManagedBookmarks folder is an ordinary bookmark node.

/** Unpacked builds only (tests): JSON here stands in for chrome.storage.managed. */
const OVERRIDE = 'stackable:managedOverride'
/**
 * Unpacked builds only (tests, 0.9.6): the override answers this many ms late, once per page, the way
 * a slow managed storage does. Pages only (localStorage).
 */
const OVERRIDE_DELAY = 'stackable:managedDelayMs'
/** chrome.storage.local (0.9.6): the locks the policy had when it last answered, for a paint that can't wait. */
const LAST_LOCKS = 'policyLocks'
/** Outside the extension (vite preview): JSON here plays the policy. */
const PREVIEW = 'stackable:managedPreview'
const DISMISSED = 'stackable:announcementsDismissed'
/** When this device first showed company spaces (ms): the onboarding space's 30 days count from it. */
const COMPANY_SEEN = 'stackable:companySeen'

type Node = chrome.bookmarks.BookmarkTreeNode & { folderType?: string; unmodifiable?: string }

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function json(raw: string | null): unknown {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Store builds always carry an update_url; a build loaded unpacked (the e2e suite) doesn't. Firefox
 * builds never carry one, so there a temporary add-on is the test build (platform.ts).
 */
function unpacked(): boolean {
  return isDevBuild()
}

/**
 * The board never waits on policy: managed storage that doesn't answer within this counts as no
 * policy for that paint, or since 0.9.6 as the locks it had when it last answered.
 */
const POLICY_WAIT_MS = 1500

/** Managed storage is read once per page and again only when Chrome reports a policy change. */
let managedAnswer: Promise<unknown> | null = null
/** The test override's delay (stackable:managedDelayMs), run once per page. */
let overrideWait: Promise<void> | null = null
/** Set by watchCompany: a policy that answers after the wait still reaches the board. */
let lateAnswer: (() => void) | null = null
/** The lock set kept in chrome.storage.local (LAST_LOCKS), as JSON; undefined until read on this page. */
let lastSeen: string | null | undefined

/**
 * The test override, unpacked builds only. Pages read it from localStorage; the service worker
 * (go links) has no localStorage, so it reads the same key from chrome.storage.local.
 */
async function readOverride(): Promise<string | null> {
  if (!unpacked()) return null
  if (typeof localStorage !== 'undefined') return readLocal(OVERRIDE)
  try {
    const v = (await chrome.storage.local.get(OVERRIDE))[OVERRIDE]
    return typeof v === 'string' ? v : null
  } catch {
    return null
  }
}

/**
 * The policy as Chrome gives it, however long that takes (0.9.6): the test override in unpacked
 * builds (late by stackable:managedDelayMs when that's set), else managed storage. Null for none;
 * managed storage that's missing or refuses counts as none. Decisions a lock can veto wait for this
 * (readLocksSettled); the board's paint races it (readPolicy).
 */
async function policyAnswer(): Promise<unknown> {
  if (!IS_EXTENSION) return json(readLocal(PREVIEW))
  const override = await readOverride()
  if (override) {
    overrideWait ??= overrideDelay()
    await overrideWait
    return json(override)
  }
  managedAnswer ??= askManaged()
  return managedAnswer
}

function askManaged(): Promise<unknown> {
  if (!chrome.storage?.managed) return Promise.resolve(null)
  // no policy, or managed storage unavailable: Chrome treats both as empty
  return chrome.storage.managed.get(null).then((v) => v ?? null, () => null)
}

/** Unpacked builds only: the test override's delay. The service worker has no localStorage, so none there. */
function overrideDelay(): Promise<void> {
  const ms = unpacked() ? Number(readLocal(OVERRIDE_DELAY)) : 0
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, Math.min(ms, 30_000))) : Promise.resolve()
}

/** Resolves with `answer`, or with `late` if it takes longer than `ms`. */
async function within<T, L>(answer: Promise<T>, ms: number, late: L): Promise<T | L> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const first = await Promise.race([answer, new Promise<L>((resolve) => (timer = setTimeout(() => resolve(late), ms)))])
  clearTimeout(timer)
  return first
}

/** The lock set the policy had when it last answered on this computer (0.9.6); null when none is kept. */
async function lastLocks(): Promise<string | null> {
  if (lastSeen === undefined) {
    try {
      const v = (await chrome.storage.local.get(LAST_LOCKS))[LAST_LOCKS]
      lastSeen ??= typeof v === 'string' ? v : null
    } catch {
      lastSeen ??= null
    }
  }
  return lastSeen
}

/** Keeps the answer's locks for the next paint that can't wait, when they differ from what's kept. */
async function rememberLocks(raw: unknown): Promise<void> {
  if (!IS_EXTENSION) return
  let locks = NO_LOCKS
  try {
    locks = parseManagedConfig(raw).lock
  } catch {
    // a malformed policy counts as none, as for the board
  }
  const next = anyLock(locks) ? JSON.stringify(locks) : null
  if ((await lastLocks()) === next) return
  lastSeen = next
  try {
    if (next) await chrome.storage.local.set({ [LAST_LOCKS]: next })
    else await chrome.storage.local.remove(LAST_LOCKS)
  } catch {
    // storage refused: the next paint just can't use them
  }
}

/**
 * For the board's paint: the policy if it answers within POLICY_WAIT_MS. Past that the paint goes
 * ahead without it, using the locks it had when it last answered (0.9.6), so locked buttons stay
 * hidden from the first frame on later loads; the board refreshes when the answer lands, if that
 * changes anything.
 */
async function readPolicy(): Promise<unknown> {
  const answer = policyAnswer()
  const late = Symbol('late')
  const first = await within(answer, POLICY_WAIT_MS, late)
  if (first !== late) {
    void rememberLocks(first)
    return first
  }
  const kept = await lastLocks()
  void answer.then((v) => {
    void rememberLocks(v)
    // Too slow for this paint: the company spaces, or the locks the paint went without, come now.
    if ((v && Object.keys(v as object).length) || kept) lateAnswer?.()
  })
  return kept ? { lock: parseLocks(json(kept)) } : null
}

/** Chrome's ManagedBookmarks folder, if the admin set that policy. */
async function managedFolder(): Promise<FolderNode | null> {
  if (!IS_EXTENSION) return null
  try {
    const [root] = (await chrome.bookmarks.getTree()) as Node[]
    // folderType arrived in Chrome 134; older versions only mark the node unmodifiable.
    const folder = ((root?.children ?? []) as Node[]).find(
      (n) => !n.url && (n.folderType === 'managed' || n.unmodifiable === 'managed'),
    )
    return (folder as FolderNode | undefined) ?? null
  } catch {
    return null
  }
}

export interface CompanyBoard {
  config: ManagedConfig
  spaces: StackableTree['spaces']
  info: NonNullable<StackableTree['company']> | null
  /** The onboarding space to open on, when this is the first time this device shows company spaces. */
  startHereId: string | null
}

/**
 * When this device first showed company spaces, stamped now if never (pages only: the service
 * worker has no localStorage and never needs the order). `fresh` is true on the stamping call.
 */
function companySeen(now: number): { at: number | null; fresh: boolean } {
  if (typeof localStorage === 'undefined') return { at: null, fresh: false }
  const at = Number(readLocal(COMPANY_SEEN))
  if (at > 0) return { at, fresh: false }
  try {
    localStorage.setItem(COMPANY_SEEN, String(now))
  } catch {
    return { at: null, fresh: false }
  }
  return { at: now, fresh: true }
}

/** The company spaces and announcement, or nothing when no policy applies. Never throws. */
export async function readCompany(now = Date.now()): Promise<CompanyBoard> {
  let config = EMPTY_CONFIG
  try {
    config = parseManagedConfig(await readPolicy())
  } catch {
    // a malformed policy shows nothing rather than breaking the board
  }
  let spaces = companySpaces(config)
  if (config.showManagedBookmarks) {
    const folder = await managedFolder()
    const extra = folder ? managedFolderSpace(folder) : null
    if (extra) spaces.push(extra)
  }
  let startHereId: string | null = null
  if (spaces.length) {
    const seen = companySeen(now)
    spaces = arrangeOnboarding(spaces, onboardingActive(seen.at, now))
    if (seen.fresh) startHereId = spaces.find((s) => s.startHere)?.id ?? null
  }
  const info =
    spaces.length || !isEmptyConfig(config)
      ? { name: companyLabel(config), announcement: config.announcement, brand: config.brand, lock: config.lock }
      : null
  return { config, spaces, info, startHereId }
}

/**
 * Just the policy's locks, for code that runs without the board's tree: Pro before the board has
 * loaded (school mode), raced like the board's paint. Never throws. `waitMs` (0.9.2): wait that long
 * for managed storage, for a decision nothing on screen is waiting for (the service worker's reverse
 * trial on install). Chrome for Testing takes about 2 s to answer, past POLICY_WAIT_MS. Since 0.9.6
 * the save popup and the calls to the AI server use readLocksSettled.
 */
export async function readLocks(opts: { waitMs?: number } = {}): Promise<CompanyLocks> {
  try {
    if (opts.waitMs && IS_EXTENSION) return parseManagedConfig(await within(policyAnswer(), opts.waitMs, null)).lock
    return parseManagedConfig(await readPolicy()).lock
  } catch {
    return NO_LOCKS
  }
}

/**
 * The policy's locks once it has answered, however long that takes (0.9.6), for every decision a
 * lock can veto: the rating card, the corner cards (corner.ts holds them for the cards), trial and
 * upgrade prompts, the tidy coach mark, and every call to the AI server. No policy, or managed
 * storage missing or refusing, is no lock. Never throws.
 */
export async function readLocksSettled(): Promise<CompanyLocks> {
  try {
    const answer = await policyAnswer()
    void rememberLocks(answer)
    return parseManagedConfig(answer).lock
  } catch {
    return NO_LOCKS
  }
}

/** Calls back when the admin's Stackboard policy changes (ManagedBookmarks changes arrive as bookmark events). */
export function watchCompany(onChange: () => void): () => void {
  if (!IS_EXTENSION || !chrome.storage?.onChanged) return () => {}
  const listener = (_changes: unknown, area: string) => {
    if (area !== 'managed') return
    managedAnswer = null
    onChange()
  }
  lateAnswer = onChange
  chrome.storage.onChanged.addListener(listener)
  return () => {
    if (lateAnswer === onChange) lateAnswer = null
    chrome.storage.onChanged.removeListener(listener)
  }
}

/** Merges the company board into a freshly read tree: company spaces first. */
export function withCompany(tree: StackableTree, company: CompanyBoard | null): StackableTree {
  if (!company || (!company.spaces.length && !company.info)) return tree
  return { ...tree, spaces: [...company.spaces, ...tree.spaces], company: company.info ?? undefined }
}

export function dismissedAnnouncements(): string[] {
  return parseDismissed(readLocal(DISMISSED))
}

export function dismissAnnouncement(id: string): void {
  try {
    localStorage.setItem(DISMISSED, JSON.stringify(addDismissed(dismissedAnnouncements(), id)))
  } catch {
    // storage blocked: the line comes back on the next new tab
  }
}
