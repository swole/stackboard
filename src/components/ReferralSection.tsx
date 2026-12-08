import { useEffect, useState } from 'react'
import { Archive, Camera, Check, Command, Copy, Eraser, Gift, ListTodo, Palette } from 'lucide-react'
import { PrimaryButton, SecondaryButton, TextInput } from './modals/Modal'
import { usePro } from '../lib/pro'
import { useReferral } from '../lib/referral'
import {
  FRIEND_GETS,
  NAME_MAX,
  REF_CAP,
  REF_COPY,
  SHARE_TARGETS,
  bankedMs,
  monthsWords,
  refLink,
  refView,
  shareUrl,
} from '../lib/refPlan'
import { shortDate } from '../lib/proPlan'

// Settings > Give Pro, get Pro (referrals, refPlan.ts): the link to share, one tap per app, how the
// friends are doing, and what a friend gets. Right after Stackboard Pro; never under the company's
// pro lock (SettingsModal leaves it out). The colours are the palette's tints, so it follows every
// look in Appearance; the invite page (site/r) shows the same six tiles in the default look's tints.
// Copy, a share button or copying the link by hand counts as sharing it, which is what starts the
// background checks (refPlan statusDue); opening this section checks a shared link at most hourly.

const ICONS: Record<string, typeof Archive> = { archive: Archive, snapshots: Camera, cleanup: Eraser, todo: ListTodo, looks: Palette, jump: Command }
/** Which palette tint each step, tile and share button wears. */
const STEP_TINTS = [1, 3, 5]
const TILE_TINTS = [0, 2, 4, 6, 5, 3]
const SHARE_TINTS = [1, 2, 4, 5, 6]

function tint(i: number): React.CSSProperties {
  return { backgroundColor: `var(--sb-tint-${i}-bg)`, color: `var(--sb-tint-${i}-fg)` }
}

const NOTES = { network: REF_COPY.noteNetwork, busy: REF_COPY.noteBusy, off: REF_COPY.noteOff } as const

export function ReferralSection() {
  const ready = useReferral((s) => s.ready)
  const status = useReferral((s) => s.status)
  const friend = useReferral((s) => s.friend)
  const paid = useReferral((s) => s.paid)
  const busy = useReferral((s) => s.busy)
  const note = useReferral((s) => s.note)
  const paidNow = usePro((s) => s.state.kind === 'pro')
  const lifetime = usePro((s) => s.state.kind === 'pro' && !!s.sub?.lifetime)
  const [name, setName] = useState('')
  const [copied, setCopied] = useState(false)
  const code = status?.code ?? null
  const link = code ? refLink(code, name) : null

  // Opening the section asks the server how a shared link is doing, at most hourly (refPlan openCheckDue).
  useEffect(() => {
    if (ready && code) void useReferral.getState().check('open')
  }, [ready, code])

  const now = Date.now()
  const view = refView({ friend, status, paid, now })
  const banked = paidNow ? bankedMs({ until: view.until, paid, now }) : 0

  const shared = () => useReferral.getState().noteShare()

  const copy = async () => {
    if (!link) return
    shared()
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      const input = document.querySelector<HTMLInputElement>('[data-ref-link]')
      input?.select()
    }
  }

  // Pro until: the end while it runs, "For life" on a lifetime key, months waiting behind a paid plan.
  const untilValue = lifetime ? REF_COPY.forLife : view.until && !paidNow ? shortDate(view.until) : banked > 0 ? `${monthsWords(banked)} saved` : REF_COPY.notYet
  const standing = lifetime ? 'lifetime' : paidNow ? 'paid' : null

  return (
    <section data-referral>
      <h3 className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        <Gift className="h-3.5 w-3.5" />
        {REF_COPY.section}
      </h3>
      <div className="mt-1 overflow-hidden rounded-xl border border-line bg-card">
        <div className="px-4 pb-3.5 pt-4" style={{ background: 'linear-gradient(135deg, var(--sb-brand-from), var(--sb-brand-to))', color: 'var(--sb-brand-ink)' }}>
          <p className="text-[15px] font-semibold leading-snug" data-ref-headline>
            {REF_COPY.headline}
          </p>
          <ol className="mt-3 grid gap-1.5 sm:grid-cols-3" data-ref-steps>
            {REF_COPY.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs font-medium leading-snug" style={tint(STEP_TINTS[i])}>
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,currentColor_16%,transparent)] text-[11px] font-bold">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="p-4">
          {!link ? (
            <div className="flex flex-wrap items-center gap-3">
              <PrimaryButton onClick={() => void useReferral.getState().getLink()} disabled={busy || !ready} data-ref-get>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Gift className="h-3.5 w-3.5" />
                  {busy ? REF_COPY.making : REF_COPY.getLink}
                </span>
              </PrimaryButton>
              {note && (
                <p className="text-xs text-danger" data-ref-note={note}>
                  {NOTES[note]}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <TextInput value={link} readOnly onFocus={(e) => e.currentTarget.select()} onCopy={shared} aria-label="Your link" spellCheck={false} data-ref-link />
                <SecondaryButton onClick={() => void copy()} data-ref-copy>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? REF_COPY.copied : REF_COPY.copy}
                  </span>
                </SecondaryButton>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5" data-ref-shares>
                {SHARE_TARGETS.map((t, i) => (
                  <a
                    key={t.key}
                    href={shareUrl(t.key, link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={shared}
                    className="rounded-full px-3 py-1 text-xs font-semibold transition hover:brightness-95"
                    style={tint(SHARE_TINTS[i])}
                    data-ref-share={t.key}
                  >
                    {t.label}
                  </a>
                ))}
              </div>
              <label className="mt-3 block">
                <span className="text-xs text-fg">{REF_COPY.nameLabel}</span>
                <TextInput
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
                  placeholder="e.g. Sam"
                  aria-label={REF_COPY.nameLabel}
                  maxLength={NAME_MAX}
                  className="mt-1"
                  data-ref-name
                />
                <span className="mt-1 block text-[11px] text-faint">{REF_COPY.nameHint}</span>
              </label>
            </>
          )}

          {(code || view.until || banked > 0) && (
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center" data-ref-progress>
              <div className="rounded-lg bg-well px-2 py-2">
                <dd className="text-lg font-semibold text-strong" data-ref-joined>
                  {status?.joined ?? 0}
                </dd>
                <dt className="text-[11px] text-muted">{REF_COPY.joined}</dt>
              </div>
              <div className="rounded-lg bg-well px-2 py-2">
                <dd className="text-lg font-semibold text-strong" data-ref-counted>
                  {status?.wins.length ?? 0}
                  <span className="text-xs font-normal text-muted"> of {REF_CAP}</span>
                </dd>
                <dt className="text-[11px] text-muted">{REF_COPY.counted}</dt>
              </div>
              <div className="rounded-lg bg-well px-2 py-2">
                <dd className="truncate pt-0.5 text-sm font-semibold leading-7 text-strong" data-ref-until>
                  {untilValue}
                </dd>
                <dt className="text-[11px] text-muted">{REF_COPY.until}</dt>
              </div>
            </dl>
          )}
          {standing && (
            <p className="mt-2 text-xs text-muted" data-ref-standing={standing}>
              {standing === 'lifetime' ? REF_COPY.lifetime : REF_COPY.paid}
            </p>
          )}

          <div className="mt-4 text-xs font-medium text-fg">{REF_COPY.friendGets}</div>
          <ul className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3" data-ref-grid>
            {FRIEND_GETS.map((f, i) => {
              const Icon = ICONS[f.key] ?? Gift
              return (
                <li key={f.key} className="rounded-lg px-2.5 py-2" style={tint(TILE_TINTS[i % TILE_TINTS.length])}>
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {f.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug opacity-85">{f.line}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed text-faint" data-ref-terms>
            {REF_COPY.terms}
          </p>
        </div>
      </div>
    </section>
  )
}
