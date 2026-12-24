import { useEffect, useRef, useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import { useStackableStore } from '../store/useStackableStore'
import { useAppearance } from '../store/useAppearance'
import { usePro } from '../lib/pro'
import { hasPro, keepsTodoFree } from '../lib/proPlan'
import { IS_EXTENSION } from '../lib/bookmarks'
import { visit } from '../lib/onboarding'
import { prefs } from '../lib/prefs'
import { WHATS_NEW_0915, WHATS_NEW_0916, WHATS_NEW_097, pickWhatsNew, proNoteText, showProLine, stillPending, whatsNew080, whatsNew090, whatsNew0915, whatsNew0916, whatsNew097, type WhatsNewCard } from '../lib/whatsNewPlan'
import { useCorner } from '../lib/corner'

/** chrome.storage.local, set by background.ts on an update from before 0.8.0. */
const WHATS_NEW_080_KEY = 'whatsNew080'
/** chrome.storage.local, set by background.ts on an update from before 0.9.0. */
const WHATS_NEW_090_KEY = 'whatsNew090'
/** chrome.storage.local, set by background.ts on an update from before 0.9.7. */
const WHATS_NEW_097_KEY = 'whatsNew097'
/** chrome.storage.local, set by background.ts on an update from before 0.9.15. */
const WHATS_NEW_0915_KEY = 'whatsNew0915'
/** chrome.storage.local, set by background.ts on an update from before 0.9.16. */
const WHATS_NEW_0916_KEY = 'whatsNew0916'

interface Updated {
  u080: boolean
  u090: boolean
  u097: boolean
  u0915: boolean
  u0916: boolean
}
const NOT_UPDATED: Updated = { u080: false, u090: false, u097: false, u0915: false, u0916: false }

/**
 * The what's-new notes: the Pro note (0.7.0, Pro lives in Settings plus
 * one note) for people who had Stackboard before Pro, and the 0.8.0 note for people who updated
 * from an older version. A corner card on at most three new tabs, retired when answered. A tab
 * shows one note at most; the Pro note goes first and the 0.8.0 note waits for a later tab.
 */
export function WhatsNew({ welcoming }: { welcoming: boolean }) {
  const loaded = useStackableStore((s) => !!s.tree)
  const ready = usePro((s) => s.ready)
  const early = usePro((s) => s.early)
  const paid = usePro((s) => s.state.kind === 'pro')
  // 0.9.6: the company policy has answered (corner.ts); no note decides before that.
  const settled = useCorner((s) => s.locks !== null)
  const [card, setCard] = useState<WhatsNewCard | null>(null)
  const [updated, setUpdated] = useState<Updated | null>(IS_EXTENSION ? null : NOT_UPDATED)
  // 0.9.0: whether this person's 0.8.0 note was still waiting when the 0.9.0 one took its place.
  const [missed080, setMissed080] = useState(false)
  // 0.9.16: the same for the 0.9.15 note, whose lines the 0.9.16 one then carries.
  const [missed0915, setMissed0915] = useState(false)
  const shownHere = useRef(false)

  useEffect(() => {
    if (!IS_EXTENSION) return
    let live = true
    chrome.storage.local
      .get([WHATS_NEW_080_KEY, WHATS_NEW_090_KEY, WHATS_NEW_097_KEY, WHATS_NEW_0915_KEY, WHATS_NEW_0916_KEY])
      .then((got) => live && setUpdated({ u080: !!got[WHATS_NEW_080_KEY], u090: !!got[WHATS_NEW_090_KEY], u097: !!got[WHATS_NEW_097_KEY], u0915: !!got[WHATS_NEW_0915_KEY], u0916: !!got[WHATS_NEW_0916_KEY] }))
      .catch(() => live && setUpdated(NOT_UPDATED))
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (shownHere.current || !loaded || !ready || updated === null || !settled) return
    const pick = pickWhatsNew({
      early,
      shows070: prefs.whatsNewShows(),
      updated080: updated.u080,
      shows080: prefs.whatsNew080Shows(),
      updated090: updated.u090,
      shows090: prefs.whatsNew090Shows(),
      updated097: updated.u097,
      shows097: prefs.whatsNew097Shows(),
      updated0915: updated.u0915,
      shows0915: prefs.whatsNew0915Shows(),
      updated0916: updated.u0916,
      shows0916: prefs.whatsNew0916Shows(),
      hasTodo: (useStackableStore.getState().tree?.todoIds?.length ?? 0) > 0,
      welcoming,
      installed: visit.firstSeen,
      now: Date.now(),
      paid,
      // School mode: the company's pro lock, from the policy's real answer (0.9.6).
      lockPro: !!useCorner.getState().locks?.pro,
    })
    if (!pick) return
    shownHere.current = true
    // 0.9.0: one corner card at a time; the trial-end recap may have it on this tab.
    if (!useCorner.getState().claim('whatsNew')) return
    if (pick === '070') prefs.setWhatsNewShows(prefs.whatsNewShows() + 1)
    else if (pick === '0916') {
      const missed = updated.u0915 && stillPending(prefs.whatsNew0915Shows())
      setMissed0915(missed)
      if (missed) prefs.setWhatsNew0915Shows(prefs.whatsNew0915Shows() + 1)
      prefs.setWhatsNew0916Shows(prefs.whatsNew0916Shows() + 1)
    } else if (pick === '0915') prefs.setWhatsNew0915Shows(prefs.whatsNew0915Shows() + 1)
    else if (pick === '097') prefs.setWhatsNew097Shows(prefs.whatsNew097Shows() + 1)
    else if (pick === '090') {
      setMissed080(updated.u080 && stillPending(prefs.whatsNew080Shows()))
      prefs.setWhatsNew090Shows(prefs.whatsNew090Shows() + 1)
    } else prefs.setWhatsNew080Shows(prefs.whatsNew080Shows() + 1)
    setCard(pick)
  }, [loaded, ready, early, updated, settled])

  const done = () => {
    setCard(null)
    useCorner.getState().release('whatsNew')
  }
  if (card === '070') return <ProNote onClose={done} />
  if (card === '080') return <Note080 onClose={done} />
  if (card === '090') return <Note090 onClose={done} missed080={missed080} />
  if (card === '097') return <Note097 onClose={done} />
  if (card === '0915') return <Note0915 onClose={done} />
  if (card === '0916') return <Note0916 onClose={done} missed0915={missed0915} />
  return null
}

function Card({ data, title, onClose, children }: { data: string; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <aside
      {...{ [data]: '' }}
      role="note"
      className="pop-in fixed bottom-4 right-4 z-30 w-[340px] max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-raised p-4 text-sm shadow-float"
    >
      <button
        onClick={onClose}
        className="absolute right-2.5 top-2.5 rounded p-1 text-faint hover:bg-hover hover:text-soft"
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <h3 className="flex items-center gap-1.5 pr-6 font-semibold text-strong">
        <Sparkles className="h-4 w-4 text-accent-text" />
        {title}
      </h3>
      {children}
    </aside>
  )
}

const PRIMARY = 'rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent hover:bg-accent-hover'
const QUIET = 'rounded-lg px-3 py-1.5 text-xs text-muted hover:bg-hover hover:text-fg'

/** 0.7.0: Pro is here; since 0.8.0 the note also names the trial and, for early users who never
 *  made one, counts to-do lists as Pro. */
function ProNote({ onClose }: { onClose: () => void }) {
  const keepsTodo = usePro((s) => keepsTodoFree(s))
  const trialOpen = usePro((s) => s.state.kind === 'free' && !s.state.trialUsed)
  // The wording depends on the to-do decision this load makes (App.tsx). The note is picked on load
  // as before and appears once that lands, so a decision arriving later never wakes up other tabs.
  const decided = usePro((s) => !s.early || s.earlyTodo !== null)
  const close = () => {
    prefs.setWhatsNewShows(-1)
    onClose()
  }
  const look = () => {
    close()
    useStackableStore.getState().openModal({ kind: 'settings' })
    setTimeout(() => document.querySelector('[data-pro]')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 80)
  }
  if (!decided) return null
  return (
    <Card data="data-whats-new" title="New: Stackboard Pro" onClose={close}>
      <p className="mt-1.5 leading-relaxed text-muted">{proNoteText({ keepsTodo, trialOpen })}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={look} className={PRIMARY}>
          See what's in Pro
        </button>
        <button onClick={close} className={QUIET}>
          Got it
        </button>
      </div>
    </Card>
  )
}

/** 0.8.0: the free features first, one line for Pro, and a way to try Packed with an Undo. */
function Note080({ onClose }: { onClose: () => void }) {
  // 0.9.6: the locks the note was decided with: the policy's real answer.
  const lock = useCorner((s) => s.locks)
  const layout = useAppearance((s) => s.appearance.layout)
  const early = usePro((s) => s.early)
  const pro = usePro((s) => hasPro(s.state))
  const todoMoved = usePro((s) => s.early && s.earlyTodo === false)
  const trialOpen = usePro((s) => s.state.kind === 'free' && !s.state.trialUsed)
  const decided = usePro((s) => !s.early || s.earlyTodo !== null)
  const text = whatsNew080({
    lockAppearance: !!lock?.appearance,
    lockImportExport: !!lock?.importExport,
    layout,
    proLine: showProLine({ hasPro: pro, early }),
    todoMoved,
    trialOpen,
    lockPro: !!lock?.pro,
    lockAi: !!lock?.ai,
  })

  const close = () => {
    prefs.setWhatsNew080Shows(-1)
    onClose()
  }
  const tryPacked = () => {
    close()
    const appearance = useAppearance.getState()
    const before = appearance.appearance.layout
    appearance.update({ layout: 'packed' })
    useStackableStore.getState().showToast({
      verb: 'Switched to',
      title: 'Packed',
      duration: 8000,
      undo: async () => useAppearance.getState().update({ layout: before }),
    })
  }

  if (!decided) return null
  return (
    <Card data="data-whats-new-080" title="What's new" onClose={close}>
      <p className="mt-1.5 leading-relaxed text-muted">{text.lead}</p>
      {text.pro && <p className="mt-1.5 leading-relaxed text-muted" data-whats-new-pro>{text.pro}</p>}
      <div className="mt-3 flex gap-2">
        {text.tryPacked && (
          <button onClick={tryPacked} className={PRIMARY} data-try-packed>
            Try Packed
          </button>
        )}
        <button onClick={close} className={text.tryPacked ? QUIET : PRIMARY}>
          Got it
        </button>
      </div>
    </Card>
  )
}

/**
 * 0.9.7: web search, the search bar (offered with a button while it's off, since people updating keep
 * it off) and Arc import. Updates from before 0.9.7 only; it takes the place of
 * the older notes.
 */
function Note097({ onClose }: { onClose: () => void }) {
  // 0.9.6: the locks the note was decided with: the policy's real answer.
  const lock = useCorner((s) => s.locks)
  const searchBarOn = useAppearance((s) => s.appearance.searchBar)
  const show = whatsNew097({ searchBarOn, lockImportExport: !!lock?.importExport })
  const close = () => {
    prefs.setWhatsNew097Shows(-1)
    onClose()
  }
  const showBar = () => {
    useAppearance.getState().update({ searchBar: true })
    close()
  }
  return (
    <Card data="data-whats-new-097" title={WHATS_NEW_097.title} onClose={close}>
      <ul className="mt-1.5 list-disc space-y-1.5 pl-4 leading-relaxed text-muted marker:text-faint">
        <li>{WHATS_NEW_097.web}</li>
        {show.bar && (
          <li data-whats-new-bar>
            {WHATS_NEW_097.bar}
            <button
              onClick={showBar}
              data-show-search-bar
              className="mt-1.5 block rounded-lg border border-line-strong bg-card px-2.5 py-1 text-xs font-medium text-fg hover:bg-hover"
            >
              {WHATS_NEW_097.showBar}
            </button>
          </li>
        )}
        {show.arc && <li data-whats-new-arc>{WHATS_NEW_097.arc}</li>}
      </ul>
      <div className="mt-3 flex gap-2">
        <button onClick={close} className={PRIMARY}>
          {WHATS_NEW_097.done}
        </button>
      </div>
    </Card>
  )
}

/** 0.9.15: the share button and Settings > New tab. Updates from before 0.9.15 only; it takes the place of the older notes. */
function Note0915({ onClose }: { onClose: () => void }) {
  // 0.9.6: the locks the note was decided with: the policy's real answer.
  const lock = useCorner((s) => s.locks)
  const close = () => {
    prefs.setWhatsNew0915Shows(-1)
    onClose()
  }
  return (
    <Card data="data-whats-new-0915" title={WHATS_NEW_0915.title} onClose={close}>
      <ul className="mt-1.5 list-disc space-y-1.5 pl-4 leading-relaxed text-muted marker:text-faint">
        {whatsNew0915({ lockImportExport: !!lock?.importExport }).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div className="mt-3 flex gap-2">
        <button onClick={close} className={PRIMARY}>
          {WHATS_NEW_0915.done}
        </button>
      </div>
    </Card>
  )
}

/** 0.9.16: to-do items drag up and down. Boards with a to-do list only; it carries the 0.9.15 lines when that note is still pending. */
function Note0916({ onClose, missed0915 }: { onClose: () => void; missed0915: boolean }) {
  // 0.9.6: the locks the note was decided with: the policy's real answer.
  const lock = useCorner((s) => s.locks)
  const close = () => {
    prefs.setWhatsNew0916Shows(-1)
    if (missed0915) prefs.setWhatsNew0915Shows(-1)
    onClose()
  }
  return (
    <Card data="data-whats-new-0916" title={WHATS_NEW_0916.title} onClose={close}>
      <ul className="mt-1.5 list-disc space-y-1.5 pl-4 leading-relaxed text-muted marker:text-faint">
        {whatsNew0916({ missed0915, lockImportExport: !!lock?.importExport }).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div className="mt-3 flex gap-2">
        <button onClick={close} className={PRIMARY}>
          {WHATS_NEW_0916.done}
        </button>
      </div>
    </Card>
  )
}

/** 0.9.0: what's new for everyone, one line for Pro with the trial, and Try Packed for anyone who missed 0.8.0's note. */
function Note090({ onClose, missed080 }: { onClose: () => void; missed080: boolean }) {
  // 0.9.6: the locks the note was decided with: the policy's real answer.
  const lock = useCorner((s) => s.locks)
  const layout = useAppearance((s) => s.appearance.layout)
  const paid = usePro((s) => s.state.kind === 'pro')
  const todoMoved = usePro((s) => s.early && s.earlyTodo === false)
  const trialOpen = usePro((s) => s.state.kind === 'free' && !s.state.trialUsed)
  const decided = usePro((s) => !s.early || s.earlyTodo !== null)
  const text = whatsNew090({
    lockAppearance: !!lock?.appearance,
    lockImportExport: !!lock?.importExport,
    layout,
    missed080,
    todoMoved,
    trialOpen,
    lockPro: !!lock?.pro,
  })
  // See what's in Pro, for anyone without a key, unless the company hides Pro (school mode).
  const offer = !paid && !lock?.pro

  const close = () => {
    prefs.setWhatsNew090Shows(-1)
    onClose()
  }
  const look = () => {
    close()
    useStackableStore.getState().openModal({ kind: 'settings' })
    setTimeout(() => document.querySelector('[data-pro]')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 80)
  }
  const tryPacked = () => {
    close()
    const appearance = useAppearance.getState()
    const before = appearance.appearance.layout
    appearance.update({ layout: 'packed' })
    useStackableStore.getState().showToast({
      verb: 'Switched to',
      title: 'Packed',
      duration: 8000,
      undo: async () => useAppearance.getState().update({ layout: before }),
    })
  }

  if (!decided) return null
  return (
    <Card data="data-whats-new-090" title="What's new" onClose={close}>
      <p className="mt-1.5 leading-relaxed text-muted">{text.lead}</p>
      {text.pro && (
        <p className="mt-1.5 leading-relaxed text-muted" data-whats-new-pro>
          {text.pro}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {text.tryPacked && (
          <button onClick={tryPacked} className={QUIET} data-try-packed>
            Try Packed
          </button>
        )}
        {offer && (
          <button onClick={look} className={PRIMARY}>
            See what's in Pro
          </button>
        )}
        <button onClick={close} className={offer ? QUIET : PRIMARY}>
          Got it
        </button>
      </div>
    </Card>
  )
}
