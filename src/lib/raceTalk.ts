import type { RaceKind } from './racePlan'

// What the background worker (race.ts) and the commentary page (src/race.ts) say to each other.

export const RACE_PORT = 'tab-race'

export interface Runner {
  title: string
  url: string
}

export interface RaceSay {
  kind: RaceKind
  a?: Runner
  b?: Runner
  /** Who is in last place now. */
  last?: Runner
}
