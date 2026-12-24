// One free AI tidy per person (0.9.5, the maintainer's go 10 Nov 2026): the daily budget every free run
// shares. Pure, with no imports, so tests/unit.test.ts checks the arithmetic. site/api/tidy.js counts
// today's markers and writes one before a free run starts: private Blob files under
// free-tidy/<UTC day>/, each named by its run's link count (free-tidy/2026-11-12/137-<random>.json)
// and holding only { at, links }, nothing about the person or the links. The extension keeps track of
// who has had theirs; nothing here can tell people apart.

/** Free runs a UTC day, for everyone together (FREE_TIDY_RUNS overrides it, and 0 stops free runs). */
export const FREE_RUNS = 300
/** ...and the links they may carry in total (FREE_TIDY_LINKS). */
export const FREE_LINKS = 30000

const PREFIX = 'free-tidy/'

/** "2026-11-12": the UTC day a run counts towards. */
export function freeDay(now) {
  return new Date(now).toISOString().slice(0, 10)
}

/** The folder a day's markers sit in, as list()'s prefix. */
export function dayPrefix(day) {
  return `${PREFIX}${day}/`
}

/** A marker's pathname before the store adds its random suffix: the day's folder, then the link count. */
export function markerPath(day, links) {
  return `${dayPrefix(day)}${links}.json`
}

/** The link count a marker's pathname carries; a name without one counts no links (the run still counts). */
export function markerLinks(pathname) {
  const m = /\/(\d+)(?:-[^/]*)?\.json$/.exec(String(pathname))
  return m ? Number(m[1]) : 0
}

/** The day so far, from its markers' pathnames: how many free runs, and how many links they carried. */
export function tally(pathnames) {
  return { runs: pathnames.length, links: pathnames.reduce((n, p) => n + markerLinks(p), 0) }
}

/** The budget: the defaults, or a whole number of 0 or more from FREE_TIDY_RUNS and FREE_TIDY_LINKS. */
export function readBudget(env = {}) {
  const num = (v, fallback) => (typeof v === 'string' && /^\d+$/.test(v.trim()) ? Number(v.trim()) : fallback)
  return { runs: num(env.FREE_TIDY_RUNS, FREE_RUNS), links: num(env.FREE_TIDY_LINKS, FREE_LINKS) }
}

/** True when one more run of `links` links stays within the day's budget. */
export function fits(used, links, budget) {
  return used.runs + 1 <= budget.runs && used.links + links <= budget.links
}

/**
 * Takes one free run out of the day's budget: 'ok', or 'free-cap' when it doesn't fit. `used(day, budget)`
 * reads the day so far and `mark(day, links)` writes this run's marker; an error in either comes out here,
 * and then nothing runs. The marker goes in before the model is asked, so a run that fails or is refused
 * counts too, and runs arriving together count each other (23 Dec 2026: until then the count was read
 * before a run and written after a good one, so a thousand sent at once all fitted). A day found full is
 * remembered, so later calls cost no read.
 */
export function createFreeGate({ used, mark }) {
  let fullDay = null
  let waiting = { runs: 0, links: 0 } // taken here, their marker still on its way
  return async function take(day, links, budget) {
    if (fullDay === day || budget.runs < 1) return 'free-cap'
    const ahead = waiting
    waiting = { runs: ahead.runs + 1, links: ahead.links + links }
    try {
      const so = await used(day, budget)
      if (so.runs >= budget.runs) fullDay = day
      if (!fits({ runs: so.runs + ahead.runs, links: so.links + ahead.links }, links, budget)) return 'free-cap'
      await mark(day, links)
      return 'ok'
    } finally {
      waiting = { runs: waiting.runs - 1, links: waiting.links - links }
    }
  }
}
