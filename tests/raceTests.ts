import { ACTIONS } from '../src/lib/commandPlan'
import { RACE_LINES, RACE_MAX, RACE_MIN, afterNeighbour, isLoose, pickRunners, planRace, raceLine, raceSeed, raceable, shortName, type RaceTab } from '../src/lib/racePlan'

// The tab race (0.9.16): who may run, that it's fair, and that a plan can be played with real tabs.
export function raceTests(eq: (label: string, got: unknown, want: unknown) => void): void {
  const tab = (id: number, more: Partial<RaceTab> = {}): RaceTab => ({ id, url: `https://site${id}.example/`, pinned: false, audible: false, incognito: false, groupId: -1, splitViewId: -1, ...more })
  const ids = (tabs: RaceTab[]) => tabs.map((t) => t.id)
  const watching = [
    tab(1, { pinned: true }),
    tab(2, { audible: true }),
    tab(3, { incognito: true }),
    tab(4, { groupId: 7 }),
    tab(5, { splitViewId: 9 }),
    tab(6, { url: 'chrome://settings/' }),
    tab(7, { url: 'chrome-extension://abc/newtab.html' }),
    tab(8, { url: '' }),
    { url: 'https://no-id.example/' },
    tab(9, { hidden: true }),
    tab(10, { sharingState: { camera: false, microphone: true } }),
  ]
  eq('race: pinned, grouped, split, playing, private, hidden, calling and browser tabs only watch', ids(raceable([...watching, tab(20), tab(21, { sharingState: { camera: false, microphone: false } })])), [20, 21])
  eq(
    'race: everyone goes back beside the neighbour they had, whatever opened, closed or moved',
    [afterNeighbour([1, 2, 3], [1, 3, 2], 2), afterNeighbour([1, 2, 3], [9, 1, 3, 2], 2), afterNeighbour([1, 2, 3], [2, 1, 3], 3), afterNeighbour([1, 2, 3], [2, 1], 2), afterNeighbour([1, 2, 3], [3, 2], 2), afterNeighbour([1, 2], [2, 1], 1)],
    [1, 2, 1, 1, 0, 0],
  )
  eq('race: a runner that is pinned, grouped or put in a split view is out', [tab(1), tab(1, { pinned: true }), tab(1, { groupId: 0 }), tab(1, { splitViewId: 3 }), { id: 1 }].map(isLoose), [true, false, false, false, true])
  eq('race: a browser without groups or split view still races', ids(raceable([{ id: 1, url: 'https://a.example/' }])), [1])
  eq('race: fewer than three tabs is no race', [pickRunners([tab(1), tab(2)]).length, pickRunners([...watching, tab(20), tab(21)]).length, pickRunners([tab(1), tab(2), tab(3)]).length], [0, 0, RACE_MIN])

  const many = Array.from({ length: 30 }, (_, i) => tab(i + 1))
  const picked = ids(pickRunners(many)) as number[]
  eq('race: eight at most, in tab strip order, nobody twice', [picked.length, new Set(picked).size, picked.every((id, i) => i === 0 || id > picked[i - 1])], [RACE_MAX, RACE_MAX, true])
  const seen = new Set<number>()
  for (let i = 0; i < 400; i++) for (const id of ids(pickRunners(many))) seen.add(id!)
  eq('race: in a big window every tab can be drawn', seen.size, 30)

  // Playing the plan's moves from the line-up has to give the same order the plan announces.
  let broken = 0
  let quiet = 0
  for (let n = RACE_MIN; n <= RACE_MAX; n++) {
    for (let seed = 1; seed <= 300; seed++) {
      const plan = planRace(n, seed * 7919)
      const order = [...plan.start]
      for (const m of plan.moves) {
        if (order[m.to] !== m.passed || order[m.to + 1] !== m.passes) broken++
        order.splice(m.to + 1, 1)
        order.splice(m.to, 0, m.passes)
        if (order[n - 1] !== m.last || !(m.hold >= 430 && m.hold <= 610)) broken++
      }
      if (order.join() !== plan.finish.join() || [...order].sort().join() !== [...Array(n).keys()].join()) broken++
      if (!plan.moves.some((m) => m.kind === 'last')) quiet++
    }
  }
  eq('race: every move is a swap of two neighbours, and the plan keeps its word', broken, 0)
  // Counted over 1,800 races: a race whose last place never changes hands is rare enough to leave alone.
  eq('race: there is nearly always a fight over last place', quiet < 9, true)

  // 8 tabs: each should lose 12.5% of the time. 40,000 races give a spread of about 0.17 points.
  for (const n of [3, 8]) {
    const lost = Array<number>(n).fill(0)
    for (let i = 0; i < 40000; i++) lost[planRace(n, 1 + i * 53617).finish[n - 1]]++
    eq(`race: with ${n} tabs, everyone is as likely to lose`, lost.filter((x) => Math.abs(x / 40000 - 1 / n) > 0.012), [])
  }
  eq('race: a seed is never 0, which would freeze the numbers', [raceSeed(() => 0), raceSeed(() => 0.999999999) < 2147483647], [1, true])

  eq('race: the two tabs of a move are cut out of the line', raceLine('pass', 0), ['', 'A', ' overtakes ', 'B', ''])
  eq('race: lines take turns', [raceLine('last', 1), raceLine('last', 4)], [['oh no, ', 'B', ''], ['oh no, ', 'B', '']])
  eq('race: no line keeps a stray A or B', Object.values(RACE_LINES).flat().filter((l) => l.split(/\b[AB]\b/).length > 3), [])
  eq('race: long titles are cut', [shortName('  short  '), shortName('a'.repeat(40)).length, shortName('a'.repeat(40)).endsWith('…')], ['short', 28, true])
  eq('race: the command bar offers it', ACTIONS.some((a) => a.id === 'race'), true)
}
