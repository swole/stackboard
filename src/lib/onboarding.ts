import { IS_EXTENSION } from './bookmarks'
import { prefs } from './prefs'
import { allLinks } from './folderPlan'
import type { StackableTree } from './types'
import { RATE_PAGE, STORE_PAGE } from './platform'

// First-run and later-life nudges (0.4.0). Everything is counted on this device only.

/** The store listing: the Chrome Web Store, or addons.mozilla.org in the Firefox build (platform.ts). */
export const STORE_URL = STORE_PAGE
export const REVIEWS_URL = RATE_PAGE
export const SHARE_URL = `${STORE_URL}?utm_source=extension&utm_medium=share&utm_campaign=settings-share`
/** Settings > Help (0.9.0). The version rides in the hash, which browsers never send to the server. */
export const HELP_URL = 'https://getstackboard.com/support'

export function helpUrl(version?: string): string {
  return version && /^\d+(\.\d+){0,3}$/.test(version) ? `${HELP_URL}#v=${version}` : HELP_URL
}

const DAY = 24 * 60 * 60 * 1000

/** This page load, counted once when the module is first imported. */
export const visit = IS_EXTENSION ? prefs.countOpen() : { opens: 0, firstSeen: Date.now() }

// ---------- "Keep it" hint ----------
// Chrome asks "Change back to Google?" the first time an extension's new tab page shows up (Firefox:
// "Your new tab has changed", Keep Changes or Manage New Tabs); one click on the wrong button quietly
// undoes the install. The background worker marks a
// fresh install (FRESH_KEY), and the first few new tabs explain the prompt.

export const FRESH_KEY = 'stackboardFresh'
const HINT_TABS = 3

export async function shouldShowKeepHint(now = Date.now()): Promise<boolean> {
  if (!IS_EXTENSION) return false
  const got = await chrome.storage.local.get(FRESH_KEY)
  const at = Number(got[FRESH_KEY]) || 0
  if (!at) return false
  if (now - at > DAY || prefs.bumpKeepHint() > HINT_TABS) {
    await chrome.storage.local.remove(FRESH_KEY)
    return false
  }
  return true
}

export async function dismissKeepHint(): Promise<void> {
  if (IS_EXTENSION) await chrome.storage.local.remove(FRESH_KEY)
}

// ---------- One-time rating ask ----------

// 0.4.1: ask sooner (3 days, 15 tabs) and at a happy moment: right after an import, a starter
// pack or a stash lands. Without one, a plain new tab asks after 25.
export const RATING_MIN_OPENS = 15
export const RATING_MIN_DAYS = 3
export const RATING_LOAD_OPENS = 25
// 0.5.3: a real milestone (the first saved bankruptcy certificate, or the third stash) asks
// after one day, whatever the tab count.
export const RATING_MILESTONE_DAYS = 1
export const RATING_MILESTONE_STASHES = 3
/** After a win the ask waits this long, so the success toast lands first (0.4.1). */
export const RATING_WIN_DELAY_MS = 1800

/** Links on the board, the ones in folders inside stacks included (0.8.0). */
export function linkCount(tree: StackableTree | null): number {
  return tree ? tree.spaces.reduce((n, s) => n + s.stacks.reduce((m, st) => m + allLinks(st).length, 0), 0) : 0
}

/**
 * When this person started using Stackboard: the earlier of the first counted new tab and the
 * creation date of the Stackboard bookmarks folder. 0.4.0 only started counting, so long-time
 * users would otherwise wait out the whole period again after updating.
 */
export function installedAt(firstSeen: number, rootDateAdded?: number): number {
  return rootDateAdded && rootDateAdded > 0 && rootDateAdded < firstSeen ? rootDateAdded : firstSeen
}

/** An ask nobody answers (the tab closed, or the address bar used instead) stops after this many new tabs (0.9.16). */
export const RATING_MAX_SHOWS = 3

/** The ask is over on this device: answered, or shown RATING_MAX_SHOWS times without an answer. */
export function ratingAnswered(answer: string | null, shows: number): boolean {
  return answer !== null || shows >= RATING_MAX_SHOWS
}

/**
 * Ask once, on a board with links in it, after 3 days of use: right after something went well
 * ('win', from 15 new tabs) or on a plain new tab ('load', from 25). A milestone ('milestone':
 * first saved certificate or third stash) asks after one day with no tab minimum. School mode: a
 * company's rating lock (`lockRating`) means never.
 */
export function shouldAskForRating(p: {
  opens: number
  firstSeen: number
  now: number
  answered: boolean
  links: number
  trigger?: 'load' | 'win' | 'milestone'
  lockRating?: boolean
}): boolean {
  if (p.lockRating) return false
  if (p.trigger === 'milestone') {
    return !p.answered && p.links > 0 && p.now - p.firstSeen >= RATING_MILESTONE_DAYS * DAY
  }
  const minOpens = p.trigger === 'win' ? RATING_MIN_OPENS : RATING_LOAD_OPENS
  return (
    !p.answered &&
    p.links > 0 &&
    p.opens >= minOpens &&
    p.now - p.firstSeen >= RATING_MIN_DAYS * DAY
  )
}

/**
 * 0.9.6: an applied tidy (free or paid; Apply pressed and the stacks written) is a milestone too.
 * 'ask' now, by the milestone rule; 'later' keeps it for the first new tab where that rule passes (a
 * tidy before the install is a day old); 'drop' once the ask is answered or the company locks it.
 * RatingPrompt asks only once nothing else is on screen, and an Undo takes the milestone back.
 */
export function tidyRatingStep(p: {
  opens: number
  firstSeen: number
  now: number
  answered: boolean
  links: number
  lockRating?: boolean
}): 'ask' | 'later' | 'drop' {
  if (p.lockRating || p.answered) return 'drop'
  return shouldAskForRating({ ...p, trigger: 'milestone' }) ? 'ask' : 'later'
}
