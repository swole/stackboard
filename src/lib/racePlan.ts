import { isImportableUrl } from './importPlan'

// The tab race: "I can't decide which tab to close, so they race for it." Up to eight of a window's
// tabs line up in a random order, overtake each other for a quarter of a minute, and the one that comes
// last is saved to the Stash space and closed. Pure, so tests/raceTests.ts covers who may run, that
// everyone has the same chance of losing, and that every move is a plain swap of two neighbours.
// Moving real tabs is lib/race.ts.

/** The stack the losers are saved in, inside the Stash space. */
export const RACE_STACK_TITLE = 'Lost the tab race'
export const RACE_MIN = 3
export const RACE_MAX = 8
const STEPS = 20

export interface RaceTab {
  id?: number
  url?: string
  pinned?: boolean
  audible?: boolean
  incognito?: boolean
  groupId?: number
  /** Two tabs side by side in one (Chrome 140+); -1 when it isn't. Moving one would move or split the pair. */
  splitViewId?: number
  /** Firefox: put out of sight by another add-on (a tab-group sidebar). */
  hidden?: boolean
  /** Firefox: a call that may be silent right now. Chrome doesn't say. */
  sharingState?: { camera?: boolean; microphone?: boolean; screen?: string }
}

/** On its own in the strip: not pinned, in no group and in no split view. Only such a tab can be raced or put back. */
export function isLoose(t: RaceTab): boolean {
  return !t.pinned && !((t.groupId ?? -1) >= 0) && !((t.splitViewId ?? -1) >= 0)
}

/**
 * Who could be closed without surprising anyone. Pinned tabs, tabs in a group, split-view tabs and tabs playing sound
 * (a call, music) only watch, and so do browser pages, which can't be saved, and
 * in Firefox tabs that are hidden or in a call. Nobody races in a private
 * window: the loser would land in synced bookmarks.
 */
export function raceable<T extends RaceTab>(tabs: readonly T[]): T[] {
  const inCall = (s: RaceTab['sharingState']) => !!(s?.camera || s?.microphone || s?.screen)
  return tabs.filter(
    (t) => typeof t.id === 'number' && isLoose(t) && !t.audible && !t.incognito && !t.hidden && !inCall(t.sharingState) && isImportableUrl(t.url ?? ''),
  )
}

/** At most eight of them, picked at random, in the order they sit in the tab strip. */
export function pickRunners<T extends RaceTab>(tabs: readonly T[], random: () => number = Math.random): T[] {
  const all = raceable(tabs)
  if (all.length < RACE_MIN) return []
  while (all.length > RACE_MAX) all.splice(Math.floor(random() * all.length), 1)
  return all
}

/**
 * Where a tab goes to stand right after the nearest one that was on its left before (`old`), in the strip
 * as it is now. `move` takes the place a tab ends up in, so one that comes from the left counts itself out.
 */
export function afterNeighbour(old: readonly number[], now: readonly number[], id: number): number {
  for (let i = old.indexOf(id) - 1; i >= 0; i--) {
    const at = now.indexOf(old[i])
    if (at >= 0) return now.indexOf(id) < at ? at : at + 1
  }
  return 0
}

export interface RaceMove {
  /** The place the overtaking tab moves up to; 0 is the lead. */
  to: number
  passes: number
  passed: number
  kind: 'lead' | 'pass' | 'last'
  /** Who is last once this move is made. */
  last: number
  /** How long to leave it on screen, in ms. */
  hold: number
}

export interface RacePlan {
  /** The line-up, as positions in the list of runners. */
  start: number[]
  moves: RaceMove[]
  finish: number[]
}

/** The whole race, decided before it starts, from one number. */
export function planRace(runners: number, seed: number): RacePlan {
  let r = seed
  const rand = () => (r = (r * 48271) % 2147483647) / 2147483647
  for (let i = 0; i < 5; i++) rand()
  // A random line-up is what makes it fair: whoever starts at the back is more likely to end there.
  const start = Array.from({ length: runners }, (_, i) => i)
  for (let i = runners - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[start[i], start[j]] = [start[j], start[i]]
  }
  const order = [...start]
  const form = order.map(() => rand())
  const moves: RaceMove[] = []
  let was = -1
  for (let s = 0; s < STEPS; s++) {
    for (const t of start) form[t] = Math.min(1, Math.max(0, form[t] + (rand() - 0.5) * 0.55))
    // The tab behind passes the one ahead, more often when it's in better form. The last places get a
    // nudge near the end, so there's a fight over them.
    let to = 0
    let best = -Infinity
    for (let i = 0; i < runners - 1; i++) {
      const edge = form[order[i + 1]] - form[order[i]] + rand() * 0.9 - (i === was ? 1 : 0) + (s > STEPS - 7 && i === runners - 2 ? 0.55 : 0)
      if (edge > best) [best, to] = [edge, i]
    }
    was = to
    const [passed, passes] = [order[to], order[to + 1]]
    order.splice(to, 2, passes, passed)
    moves.push({ to, passes, passed, kind: to === 0 ? 'lead' : to === runners - 2 ? 'last' : 'pass', last: order[runners - 1], hold: 430 + rand() * 180 })
  }
  return { start, moves, finish: order }
}

export function raceSeed(random: () => number = Math.random): number {
  return 1 + Math.floor(random() * 2147483645)
}

// ---------- the commentary ----------

export type RaceKind = 'start' | RaceMove['kind'] | 'over' | 'saved' | 'kept' | 'off' | 'past'

/** What the commentator says. A and B stand for the two tabs of a move. */
export const RACE_LINES: Record<RaceKind, readonly string[]> = {
  start: ["and they're off"],
  pass: ['A overtakes B', 'A squeezes past B', 'B lets A through', 'A goes round the outside of B'],
  lead: ['A takes the lead!', 'A in front!', 'it is A now!'],
  last: ['B drops to last', 'oh no, B', 'A is out of last place'],
  over: ['A came last'],
  saved: ['saved it. closed it.'],
  kept: ['it gets to stay after all'],
  off: ['race called off. nothing was closed'],
  past: ['that race is over'],
}

/** A line split around its A and B, ready to be shown: ['', 'A', ' overtakes ', 'B', '']. */
export function raceLine(kind: RaceKind, nth: number): string[] {
  const lines = RACE_LINES[kind]
  return lines[nth % lines.length].split(/\b([AB])\b/)
}

export function shortName(title: string, max = 28): string {
  const t = title.trim()
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t
}
