import { useEffect, useRef, useState } from 'react'
import { Gift, PartyPopper } from 'lucide-react'
import { useStackableStore } from '../store/useStackableStore'
import { IS_EXTENSION } from '../lib/bookmarks'
import { useCorner } from '../lib/corner'
import { installedAt, visit } from '../lib/onboarding'
import { prefs } from '../lib/prefs'
import { usePro } from '../lib/pro'
import { useReferral } from '../lib/referral'
import {
  GIFT_WON_LINE,
  REF_ASK_DELAY_MS,
  REF_ASK_WIN_DELAY_MS,
  REF_COPY,
  REF_DAYS,
  bankedMs,
  cornerShownOn,
  giftDayLabel,
  giftWaitDay,
  giftWaitLine,
  giftWaitTitle,
  giftWonDue,
  giftWonTitle,
  localDay,
  newWins,
  readAskMarker,
  refAskDue,
  refView,
  winAddsTime,
  winCardDue,
  winTitle,
} from '../lib/refPlan'
import { CornerCard, PRIMARY, QUIET, openProSettings, openReferralSettings } from './CornerCard'

// Give Pro, get Pro's corner cards (refPlan.ts has the rules):
// - RefGiftCard: the friend. On their first and second day "Sam sent you 6 months of Pro" with the
//   day count (Day 1 of 3), and once on their third day "6 months of Pro are yours, a gift from Sam,
//   until <date>".
// - RefWinCard: the person who shared, once per friend counted: "A friend you invited is using
//   Stackboard: 6 months of Pro for you, until <date>", or "6 more months" when they add to Pro from
//   friends that is still running.
// - RefAskCard: the ask to share, twice at most, after a win from day 5 or on any new tab from day 10.
// The first two take the corner as soon as it's free, on this tab or the next; the ask decides last.
// None shows under the company's pro lock, on the welcome screen or while the rating ask is up.

/** The news cards wait this long after the board and the server's answer, so load-time cards go first. */
const NEWS_DELAY_MS = 1200

/** Months from friends now, from what this computer holds. */
function currentView() {
  const r = useReferral.getState()
  const now = Date.now()
  return { view: refView({ friend: r.friend, status: r.status, paid: r.paid, now }), now }
}

export function RefGiftCard({ welcoming }: { welcoming: boolean }) {
  const loaded = useStackableStore((s) => !!s.tree)
  const ready = useReferral((s) => s.ready)
  const proReady = usePro((s) => s.ready)
  const friend = useReferral((s) => s.friend)
  const days = useReferral((s) => s.days)
  const holder = useCorner((s) => s.holder)
  const ratingOpen = useCorner((s) => s.ratingOpen)
  const settled = useCorner((s) => s.locks !== null)
  const [shown, setShown] = useState<{ day: number | null; title: string; line: string } | null>(null)

  // Decides when the friend's claim, a new day or the third day's answer lands, a beat after load.
  useEffect(() => {
    if (shown || !friend || !loaded || !ready || !proReady || !settled || !IS_EXTENSION || welcoming || ratingOpen || holder) return
    const id = setTimeout(() => {
      const corner = useCorner.getState()
      const r = useReferral.getState()
      if (!r.friend || corner.ratingOpen) return
      const lockPro = !!corner.locks?.pro
      const now = Date.now()
      if (giftWonDue({ friend: r.friend, seen: r.seen, now, lockPro, welcoming })) {
        if (!corner.claim('refGift')) return
        const pro = usePro.getState()
        const { view } = currentView()
        const banked = pro.state.kind === 'pro' && bankedMs({ until: view.until, paid: r.paid, now }) > 0
        r.markSeen({ gift: true, giftDay: REF_DAYS })
        setShown({ day: null, title: giftWonTitle({ name: r.friend.name, until: view.until, banked }), line: GIFT_WON_LINE })
        return
      }
      const day = giftWaitDay({ friend: r.friend, days: r.days, seen: r.seen, now, lockPro, welcoming })
      if (day === null || !corner.claim('refGift')) return
      r.markSeen({ giftDay: day })
      setShown({ day, title: giftWaitTitle(r.friend.name), line: giftWaitLine(day, usePro.getState().state.kind === 'trial') })
    }, NEWS_DELAY_MS)
    return () => clearTimeout(id)
  }, [shown, friend, days, loaded, ready, proReady, settled, welcoming, ratingOpen, holder])

  if (!shown || welcoming) return null

  const close = () => {
    setShown(null)
    useCorner.getState().release('refGift')
  }
  const look = () => {
    close()
    openProSettings()
  }

  return (
    <CornerCard data={{ 'data-ref-gift': shown.day === null ? 'won' : 'waiting' }} onClose={close}>
      <h3 className="flex items-start gap-1.5 pr-6 font-semibold text-strong">
        <Gift className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
        {shown.title}
      </h3>
      {shown.day !== null && (
        <div className="mt-2 flex items-center gap-2" data-ref-gift-day={shown.day}>
          <span className="flex gap-1" aria-hidden>
            {Array.from({ length: REF_DAYS }, (_, i) => (
              <span key={i} className={`h-1.5 w-6 rounded-full ${i < (shown.day as number) ? 'bg-accent' : 'bg-well'}`} />
            ))}
          </span>
          <span className="text-xs font-semibold text-accent-text">{giftDayLabel(shown.day)}</span>
        </div>
      )}
      <p className="mt-1.5 leading-relaxed text-muted">{shown.line}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={look} className={PRIMARY} data-ref-gift-see>
          {REF_COPY.seePro}
        </button>
      </div>
    </CornerCard>
  )
}

export function RefWinCard({ welcoming }: { welcoming: boolean }) {
  const loaded = useStackableStore((s) => !!s.tree)
  const ready = useReferral((s) => s.ready)
  const proReady = usePro((s) => s.ready)
  const status = useReferral((s) => s.status)
  const seenWins = useReferral((s) => s.seen.wins)
  const holder = useCorner((s) => s.holder)
  const ratingOpen = useCorner((s) => s.ratingOpen)
  const settled = useCorner((s) => s.locks !== null)
  const [shown, setShown] = useState<string | null>(null)

  useEffect(() => {
    if (shown || !status || !loaded || !ready || !proReady || !settled || !IS_EXTENSION || welcoming || ratingOpen || holder) return
    const id = setTimeout(() => {
      const corner = useCorner.getState()
      const r = useReferral.getState()
      const fresh = newWins({ status: r.status, seen: r.seen })
      if (!winCardDue({ fresh, lockPro: !!corner.locks?.pro, welcoming }) || corner.ratingOpen) return
      if (!corner.claim('refWin')) return
      const pro = usePro.getState()
      const paidNow = pro.state.kind === 'pro'
      const { view, now } = currentView()
      const banked = paidNow && bankedMs({ until: view.until, paid: r.paid, now }) > 0
      const more = winAddsTime({ friend: r.friend, status: r.status, seenWins: r.seen.wins, paid: r.paid })
      r.markSeen({ wins: Math.min(r.status?.wins.length ?? 0, 12) })
      setShown(winTitle({ count: fresh, until: view.until, banked, lifetime: paidNow && !!pro.sub?.lifetime, more }))
    }, NEWS_DELAY_MS)
    return () => clearTimeout(id)
  }, [shown, status, seenWins, loaded, ready, proReady, settled, welcoming, ratingOpen, holder])

  if (!shown || welcoming) return null

  const close = () => {
    setShown(null)
    useCorner.getState().release('refWin')
  }
  const share = () => {
    close()
    openReferralSettings()
  }

  return (
    <CornerCard data={{ 'data-ref-win': '' }} onClose={close}>
      <h3 className="flex items-start gap-1.5 pr-6 font-semibold text-strong">
        <PartyPopper className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
        {shown}
      </h3>
      <div className="mt-3 flex gap-2">
        <button onClick={share} className={PRIMARY} data-ref-win-share>
          {REF_COPY.shareAgain}
        </button>
      </div>
    </CornerCard>
  )
}

export function RefAskCard({ welcoming }: { welcoming: boolean }) {
  const loaded = useStackableStore((s) => !!s.tree)
  const ready = useReferral((s) => s.ready)
  const proReady = usePro((s) => s.ready)
  const wins = useStackableStore((s) => s.wins)
  const tidied = useStackableStore((s) => s.tidied)
  const ratingOpen = useCorner((s) => s.ratingOpen)
  const settled = useCorner((s) => s.locks !== null)
  const [shown, setShown] = useState(false)
  // Decisions run from timers that may hold an older render: this keeps one show per tab.
  const shownHere = useRef(false)
  const decidedLoad = useRef(false)
  // The wins and tidies this tab started with: only a new one counts as "something went well".
  const firstWins = useRef<number | null>(null)
  const welcome = useRef(welcoming)
  welcome.current = welcoming

  const decide = (trigger: 'load' | 'win') => {
    if (shownHere.current) return
    const corner = useCorner.getState()
    const r = useReferral.getState()
    const now = Date.now()
    const due = refAskDue({
      trigger,
      now,
      installedAt: installedAt(visit.firstSeen, useStackableStore.getState().tree?.rootDateAdded),
      opens: visit.opens,
      marker: readAskMarker(prefs.refAsk()),
      hasLink: !!r.status?.code,
      cornerToday: cornerShownOn(prefs.cornerDay(), localDay(now), 'refAsk'),
      lockPro: !!corner.locks?.pro || r.locked,
      welcoming: welcome.current,
    })
    if (!due || corner.ratingOpen || corner.moment || !corner.claim('refAsk')) return
    const marker = readAskMarker(prefs.refAsk())
    prefs.setRefAsk({ shows: marker.shows + 1, at: now })
    shownHere.current = true
    setShown(true)
  }

  // On load: last of all the cards.
  useEffect(() => {
    if (decidedLoad.current || !loaded || !ready || !proReady || !settled || !IS_EXTENSION) return
    const id = setTimeout(() => {
      decidedLoad.current = true
      firstWins.current ??= wins + tidied
      decide('load')
    }, REF_ASK_DELAY_MS)
    return () => clearTimeout(id)
  }, [loaded, ready, proReady, settled])

  // After something went well on this tab: a beat later, once the rating ask and the moment line had their turn.
  useEffect(() => {
    if (!IS_EXTENSION || !loaded) return
    if (firstWins.current === null) {
      firstWins.current = wins + tidied
      return
    }
    if (wins + tidied <= firstWins.current) return
    firstWins.current = wins + tidied
    const id = setTimeout(() => decide('win'), REF_ASK_WIN_DELAY_MS)
    return () => clearTimeout(id)
  }, [wins, tidied, loaded])

  if (!shown || welcoming || ratingOpen) return null

  const close = () => {
    setShown(false)
    useCorner.getState().release('refAsk')
  }
  const getLink = () => {
    prefs.setRefAsk({ shows: -1, at: Date.now() })
    close()
    void useReferral.getState().getLink()
    openReferralSettings()
  }

  return (
    <CornerCard data={{ 'data-ref-ask': '' }} onClose={close}>
      <h3 className="flex items-center gap-1.5 pr-6 font-semibold text-strong">
        <Gift className="h-4 w-4 text-accent-text" />
        {REF_COPY.askTitle}
      </h3>
      <p className="mt-1.5 leading-relaxed text-muted">{REF_COPY.askLine}</p>
      <div className="mt-3 flex items-center gap-2">
        <button onClick={getLink} className={PRIMARY} data-ref-ask-get>
          {REF_COPY.getLink}
        </button>
        <button onClick={close} className={QUIET} data-ref-ask-later>
          {REF_COPY.notNow}
        </button>
      </div>
    </CornerCard>
  )
}

/** The one line the trial-end card and "Didn't get Pro?" carry (never under the pro lock). */
export function RefNudge({ onOpen }: { onOpen: () => void }) {
  const lockedHere = useCorner((s) => !!s.locks?.pro)
  const locked = useReferral((s) => s.locked)
  if (lockedHere || locked || !IS_EXTENSION) return null
  return (
    <button
      type="button"
      onClick={() => {
        onOpen()
        openReferralSettings()
      }}
      className="mt-2.5 block text-left text-xs text-muted underline-offset-2 hover:text-fg hover:underline"
      data-ref-nudge
    >
      {REF_COPY.nudge}
    </button>
  )
}
