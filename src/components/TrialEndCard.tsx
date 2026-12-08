import { useEffect, useRef, useState } from 'react'
import { Crown } from 'lucide-react'
import { useStackableStore } from '../store/useStackableStore'
import { useArchive } from '../lib/autoArchive'
import { IS_EXTENSION } from '../lib/bookmarks'
import { useCorner } from '../lib/corner'
import { pickTrialCard, trialCardTitle, trialStopsLine, type TrialCard } from '../lib/nudgePlan'
import { prefs } from '../lib/prefs'
import { openCheckout, usePro } from '../lib/pro'
import { checkoutPending, lifetimePrice, priceLabel } from '../lib/proPlan'
import { loadStats } from '../lib/proStats'
import { statsLine } from '../lib/statsPlan'
import { useTodayStrip } from '../lib/todayStrip'
import { CornerCard, PRIMARY, QUIET } from './CornerCard'
import { RefNudge } from './ReferralCards'

/**
 * The trial-end recap (0.9.0): in the trial's last two days and on the first tabs after it ends,
 * one corner card with what Pro did on this computer and Keep Pro. Decided once, when this tab
 * loads, so a trial starting or ending in another tab never wakes a tab that's already open. On at
 * most two new tabs each, retired when answered. The same for a trial that started by itself on
 * install (0.9.2), and Pro for life sits beside Keep Pro. 0.9.4: a line after the numbers says what
 * stops when the trial ends, naming auto-archive and the Today strip only while they're switched on
 * (trialStopsLine in nudgePlan.ts), and that everything they made stays. Give Pro, get Pro adds one
 * line under the buttons: Pro free for a friend's 6 months, opening Settings at that section.
 */
export function TrialEndCard() {
  const loaded = useStackableStore((s) => !!s.tree)
  const ready = usePro((s) => s.ready)
  const early = usePro((s) => s.early)
  // What stops follows the two settings, once both have been read.
  const archiveReady = useArchive((s) => s.ready)
  const archiveOn = useArchive((s) => !!s.afterMs)
  const stripReady = useTodayStrip((s) => s.ready)
  const stripOn = useTodayStrip((s) => s.on)
  const [card, setCard] = useState<{ kind: TrialCard; title: string; line: string | null; startedAt: number } | null>(null)
  const decided = useRef(false)
  // 0.9.6: the company policy has answered (corner.ts); the recap doesn't decide before that.
  const settled = useCorner((s) => s.locks !== null)

  useEffect(() => {
    if (decided.current || !loaded || !ready || !settled || !IS_EXTENSION) return
    decided.current = true
    const { state, trialStartedAt, checkoutAt } = usePro.getState()
    const now = Date.now()
    const kind = pickTrialCard({
      state,
      trialStartedAt,
      now,
      endingShows: prefs.trialCardShows('ending'),
      endedShows: prefs.trialCardShows('ended'),
      checkoutPending: checkoutPending(checkoutAt, now),
      // School mode: the pro lock from the policy's real answer (0.9.6).
      lockPro: !!useCorner.getState().locks?.pro,
    })
    if (!kind || !trialStartedAt || !useCorner.getState().claim('trialEnd')) return
    prefs.setTrialCardShows(kind, prefs.trialCardShows(kind) + 1)
    void loadStats().then((stats) => setCard({ kind, title: trialCardTitle(kind, trialStartedAt, now), line: statsLine(stats), startedAt: trialStartedAt }))
  }, [loaded, ready, settled])

  if (!card) return null

  const answer = () => {
    prefs.setTrialCardShows(card.kind, -1)
    setCard(null)
    useCorner.getState().release('trialEnd')
  }
  const keep = () => {
    answer()
    openCheckout('trial-end')
  }
  const once = () => {
    answer()
    openCheckout('trial-end-lifetime', { lifetime: true })
  }

  return (
    <CornerCard data={{ 'data-trial-end': card.kind }} onClose={answer}>
      <h3 className="flex items-center gap-1.5 pr-6 font-semibold text-strong">
        <Crown className="h-4 w-4 text-accent-text" />
        {card.title}
      </h3>
      {card.line && (
        <p className="mt-1.5 leading-relaxed text-muted" data-trial-end-stats>
          {card.line}
        </p>
      )}
      {/* It also takes the place of the ended card's "Pro features are paused" line (0.9.0). */}
      {archiveReady && stripReady && (
        <p className="mt-1.5 leading-relaxed text-muted" data-trial-end-stops>
          {trialStopsLine({ card: card.kind, trialStartedAt: card.startedAt, archiveOn, stripOn })}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <button onClick={keep} className={PRIMARY} data-trial-keep>
          Keep Pro for {priceLabel(early, Date.now())}
        </button>
        <button onClick={once} className="text-xs text-muted underline underline-offset-2 hover:text-fg" data-trial-lifetime>
          or {lifetimePrice(Date.now())} once
        </button>
        {/* System fonts differ in width: when the row is full, Not now drops to the right of the next line. */}
        <button onClick={answer} className={`${QUIET} ml-auto`}>
          Not now
        </button>
      </div>
      <RefNudge onOpen={answer} />
    </CornerCard>
  )
}
