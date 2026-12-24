// Per-device UI memory. localStorage is synchronous, so the first paint already shows the
// right space with no flicker. Bookmark ids are per-device too, so nothing here should sync.

import { parseOpenFolders, OPEN_FOLDERS_MAX } from './folderPlan'
import type { FoundingWindow } from './nudgePlan'

const LAST_SPACE = 'stackable:lastSpaceId'
const OPEN_FOLDERS = 'stackable:openFolders'
const SIDEBAR_COLLAPSED = 'stackable:sidebarCollapsed'
const STACK_LIST_FOLDED = 'stackable:stackListFolded'
const OPENS = 'stackable:opens'
const FIRST_SEEN = 'stackable:firstSeen'
const RATING = 'stackable:rating'
const RATING_SHOWS = 'stackable:ratingShows'
const KEEP_HINT_SHOWN = 'stackable:keepHintShown'
const STASHES = 'stackable:stashes'
const WHATS_NEW = 'stackable:whatsNew070'
const WHATS_NEW_080 = 'stackable:whatsNew080'
const WHATS_NEW_090 = 'stackable:whatsNew090'
const WHATS_NEW_097 = 'stackable:whatsNew097'
const WHATS_NEW_0915 = 'stackable:whatsNew0915'
const WHATS_NEW_0916 = 'stackable:whatsNew0916'
const TRIAL_ENDING = 'stackable:trialEnding'
const TRIAL_ENDED = 'stackable:trialEnded'
const MOMENTS = 'stackable:proMoments'
const REVERSE_TRIAL = 'stackable:reverseTrial'
const WHY_NOT_AT = 'stackable:whyNotAt'
const WHY_NOT_ASKED = 'stackable:whyNotAsked'
const FOUNDING_NOTE = 'stackable:foundingNote'
const TIDY_COACH = 'stackable:tidyCoach'
const TIDY_WIN = 'stackable:tidyWin'
const WRAPPED_2026 = 'stackable:wrapped2026'
const CORNER_DAY = 'stackable:cornerDay'
const REF_ASK = 'stackable:refAsk'

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // storage blocked: the app still works, it just forgets
  }
}

export const prefs = {
  lastSpaceId: () => read(LAST_SPACE),
  setLastSpaceId: (id: string | null) => write(LAST_SPACE, id),
  sidebarCollapsed: () => read(SIDEBAR_COLLAPSED) === '1',
  setSidebarCollapsed: (collapsed: boolean) => write(SIDEBAR_COLLAPSED, collapsed ? '1' : null),
  /** The selected space's stack list in the sidebar is folded away (0.9.7, U6), for every space. */
  stackListFolded: () => read(STACK_LIST_FOLDED) === '1',
  setStackListFolded: (folded: boolean) => write(STACK_LIST_FOLDED, folded ? '1' : null),
  /** Folders inside stacks that are open on this device, by id (0.8.0); the rest show folded. */
  openFolders: (): string[] => parseOpenFolders(read(OPEN_FOLDERS)),
  setOpenFolders: (ids: string[]) => write(OPEN_FOLDERS, ids.length ? JSON.stringify(ids.slice(-OPEN_FOLDERS_MAX)) : null),

  /** Counts this new tab (call once per page load). Nothing here leaves the device. */
  countOpen: (now = Date.now()): { opens: number; firstSeen: number } => {
    const opens = (Number(read(OPENS)) || 0) + 1
    write(OPENS, String(opens))
    let firstSeen = Number(read(FIRST_SEEN)) || 0
    if (!firstSeen) {
      firstSeen = now
      write(FIRST_SEEN, String(now))
    }
    return { opens, firstSeen }
  },
  /** 'rated' or 'dismissed' once the one-time rating ask has been answered. */
  rating: () => read(RATING),
  setRating: (answer: 'rated' | 'dismissed') => write(RATING, answer),
  /** New tabs the rating ask has shown on (0.9.16); left unanswered it stops after a few (ratingAnswered). */
  ratingShows: (): number => Number(read(RATING_SHOWS)) || 0,
  bumpRatingShows: () => write(RATING_SHOWS, String((Number(read(RATING_SHOWS)) || 0) + 1)),
  stashes: (): number => Number(read(STASHES)) || 0,
  /** The same count, or null when this device has never counted a stash (0.9.10: the year's picture leaves it out). */
  stashesCounted: (): number | null => {
    const raw = read(STASHES)
    return raw === null ? null : Number(raw) || 0
  },
  /** Counts a finished stash on this device and returns the new total (rating milestone, 0.5.3). */
  bumpStashes: (): number => {
    const n = (Number(read(STASHES)) || 0) + 1
    write(STASHES, String(n))
    return n
  },
  /** New tabs that showed the 0.7.0 what's-new note; -1 once it was answered (0.7.0). */
  whatsNewShows: (): number => Number(read(WHATS_NEW)) || 0,
  setWhatsNewShows: (n: number) => write(WHATS_NEW, String(n)),
  /** The same for the 0.8.0 note (0.8.0). */
  whatsNew080Shows: (): number => Number(read(WHATS_NEW_080)) || 0,
  setWhatsNew080Shows: (n: number) => write(WHATS_NEW_080, String(n)),
  whatsNew090Shows: (): number => Number(read(WHATS_NEW_090)) || 0,
  setWhatsNew090Shows: (n: number) => write(WHATS_NEW_090, String(n)),
  /** The same for the 0.9.7 note (0.9.7). */
  whatsNew097Shows: (): number => Number(read(WHATS_NEW_097)) || 0,
  setWhatsNew097Shows: (n: number) => write(WHATS_NEW_097, String(n)),
  /** The same for the 0.9.15 note (0.9.15). */
  whatsNew0915Shows: (): number => Number(read(WHATS_NEW_0915)) || 0,
  setWhatsNew0915Shows: (n: number) => write(WHATS_NEW_0915, String(n)),
  /** The same for the 0.9.16 note (0.9.16). */
  whatsNew0916Shows: (): number => Number(read(WHATS_NEW_0916)) || 0,
  setWhatsNew0916Shows: (n: number) => write(WHATS_NEW_0916, String(n)),
  /** New tabs that showed the trial-end recap, ending and ended; -1 once answered (0.9.0). */
  trialCardShows: (card: 'ending' | 'ended'): number => Number(read(card === 'ending' ? TRIAL_ENDING : TRIAL_ENDED)) || 0,
  setTrialCardShows: (card: 'ending' | 'ended', n: number) => write(card === 'ending' ? TRIAL_ENDING : TRIAL_ENDED, String(n)),
  /** How many times the auto-archive line showed after a stash or a bankruptcy (0.9.0). */
  moments: (): number => Number(read(MOMENTS)) || 0,
  setMoments: (n: number) => write(MOMENTS, String(n)),
  /** New tabs that showed the reverse-trial card; -1 once answered (0.9.2). */
  reverseTrialShows: (): number => Number(read(REVERSE_TRIAL)) || 0,
  setReverseTrialShows: (n: number) => write(REVERSE_TRIAL, String(n)),
  /** The checkout (its checkoutAt) the "what stopped you?" card last asked about, 0 for none (0.9.3). */
  whyNotAt: (): number => Number(read(WHY_NOT_AT)) || 0,
  /** How many checkouts that card has asked about on this device. */
  whyNotAsked: (): number => Number(read(WHY_NOT_ASKED)) || 0,
  /** The card asked about the checkout opened at `at`: never again for that one. */
  markWhyNot: (at: number) => {
    write(WHY_NOT_AT, String(at))
    write(WHY_NOT_ASKED, String((Number(read(WHY_NOT_ASKED)) || 0) + 1))
  },
  /** The window the December note last showed in on this device, or null (0.9.5). */
  foundingNote: (): FoundingWindow | null => {
    const w = read(FOUNDING_NOTE)
    return w === 'december' || w === 'last-days' ? w : null
  },
  setFoundingNote: (w: FoundingWindow) => write(FOUNDING_NOTE, w),
  /** The tidy coach mark has shown in this Chrome profile on this computer (0.9.6): it shows once. */
  tidyCoachShown: (): boolean => read(TIDY_COACH) !== null,
  setTidyCoachShown: (at = Date.now()) => write(TIDY_COACH, String(at)),
  /**
   * When a tidy was applied, until the rating ask has taken it as a milestone (0.9.6): a tidy before
   * the install is a day old waits here for the first new tab after that. Null for none.
   */
  tidyWin: (): number | null => {
    const at = Number(read(TIDY_WIN))
    return at > 0 ? at : null
  },
  setTidyWin: (at: number) => write(TIDY_WIN, String(at)),
  clearTidyWin: () => write(TIDY_WIN, null),
  /** "Your 2026 in Stackboard" (0.9.10): the card's marker as stored, JSON (wrappedPlan.ts parses it). */
  wrapped2026: (): string | null => read(WRAPPED_2026),
  setWrapped2026: (json: string) => write(WRAPPED_2026, json),
  /**
   * What took the bottom-right corner (and whether the rating ask showed) on this computer today,
   * as "2026-12-06 whatsNew,rating" (Give Pro, get Pro: its ask keeps off such a day; refPlan.ts).
   */
  cornerDay: (): string | null => read(CORNER_DAY),
  setCornerDay: (record: string) => write(CORNER_DAY, record),
  /** The Give Pro, get Pro ask's marker as stored, JSON (refPlan readAskMarker). */
  refAsk: (): string | null => read(REF_ASK),
  setRefAsk: (marker: { shows: number; at: number }) => write(REF_ASK, JSON.stringify(marker)),
  /** How many new tabs have shown the "Keep it" hint, including this one. */
  bumpKeepHint: (): number => {
    const n = (Number(read(KEEP_HINT_SHOWN)) || 0) + 1
    write(KEEP_HINT_SHOWN, String(n))
    return n
  },
}
