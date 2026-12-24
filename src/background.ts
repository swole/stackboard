import { archiveIdleTabs, declareBankruptcy, stashWindow } from './lib/stash'
import { raceTabs } from './lib/race'
import { UNINSTALL_PAGE, uninstallUrl } from './lib/uninstall'
import { PRO_VERSION, REVERSE_TRIAL, compareVersions, reverseTrialOnInstall } from './lib/proPlan'
import { onShareMessage } from './lib/shareWorker'
import { onProMessage } from './lib/proHandoff'
import { onRefMessage, reloadRefPages } from './lib/refHandoff'
import { UNDO_MESSAGE, readTree, recreateNode, type NodeSnapshot } from './lib/bookmarks'
import { readCompany, readLocks, watchCompany } from './lib/company'
import { defaultGoDescription, goEntries, goSuggestions, looksLikeUrl, plainDescription, rankGo, searchDisposition, type GoEntry } from './lib/goLinks'
import { forgetTab, noteActivated, startTabSeen } from './lib/tabSeen'
import { PACKED_VERSION, SEARCH_BAR_VERSION, settingsAfterUpdate } from './lib/appearance'
import { REVEAL_SPLIT, firstRunArm, type FirstRunArm } from './lib/revealPlan'
import { IS_FIREFOX, isDevBuild, isDevBuildSettled } from './lib/platform'

// Service worker (0.4.0). In Firefox (no extension service workers) the same file runs as an event
// page: manifest.firefox.ts lists it under background.scripts.
// 1. On a fresh install, open a new tab so people land on Stackboard straight away: the welcome
//    screen offers to bring in their bookmarks, and the "Keep it" hint explains Chrome's
//    "Change back to Google?" prompt. Updates and reloads do nothing.
// 2. "Stash this window" runs here, from the popup (a message) or the keyboard shortcut, because
//    the popup closes itself as soon as the new tab takes focus and would cut the stash short.

// Keep in sync with FRESH_KEY in src/lib/onboarding.ts and REVEAL_KEY in src/lib/revealPlan.ts.
const FRESH_KEY = 'stackboardFresh'
const REVEAL_KEY = 'stackboardReveal'

// 3. (0.5.5) If the extension is removed, Chrome opens getstackboard.com/bye with our version, so
//    people learn their bookmarks are safe and can say why they left. Set on every worker start.
//    Firefox gets the plain address: a version is technical data, which needs the person's OK there.
chrome.runtime.setUninstallURL(IS_FIREFOX ? UNINSTALL_PAGE : uninstallUrl(chrome.runtime.getManifest().version), () => void chrome.runtime.lastError)

// Keep in sync with EARLY_KEY in src/lib/pro.ts.
const EARLY_KEY = 'proEarly'
// Keep in sync with STORAGE_KEY in src/store/useAppearance.ts.
const APPEARANCE_KEY = 'appearance'

/**
 * 7. (0.8.0) Packed stacks are the default for new installs only. A board updated from before
 *    0.8.0 keeps Rows: the saved settings get layout Rows (or just that, when none were saved),
 *    and a layout someone picked stays. The page's boot copy can't be written from here, but one
 *    from before 0.8.0 has no layout and reads as Rows too (parseSavedAppearance).
 *    (0.9.7) The same for the board's search bar: on for new installs, off for a board updated from
 *    before 0.9.7 (a boot copy from before has no searchBar and reads as off). One read and one write
 *    for both, so neither change can overwrite the other.
 */
async function keepOldBoardLooks(previousVersion: string): Promise<void> {
  const beforeRows = compareVersions(previousVersion, PACKED_VERSION) < 0
  const beforeSearchBar = compareVersions(previousVersion, SEARCH_BAR_VERSION) < 0
  if (!beforeRows && !beforeSearchBar) return
  const saved = (await chrome.storage.local.get(APPEARANCE_KEY))[APPEARANCE_KEY]
  const next = settingsAfterUpdate(saved, { beforeRows, beforeSearchBar })
  if (next) await chrome.storage.local.set({ [APPEARANCE_KEY]: next })
}

// Keep in sync with WHATS_NEW_080_KEY, WHATS_NEW_090_KEY, WHATS_NEW_097_KEY, WHATS_NEW_0915_KEY and WHATS_NEW_0916_KEY in src/components/WhatsNew.tsx.
const WHATS_NEW_080_KEY = 'whatsNew080'
const WHATS_NEW_090_KEY = 'whatsNew090'
const WHATS_NEW_097_KEY = 'whatsNew097'
const WHATS_NEW_0915_KEY = 'whatsNew0915'
const WHATS_NEW_0916_KEY = 'whatsNew0916'

/** 8. (0.8.0) An update from before 0.8.0 marks this computer for the 0.8.0 what's-new note. */
async function markWhatsNew080(previousVersion: string): Promise<void> {
  if (compareVersions(previousVersion, PACKED_VERSION) >= 0) return
  await chrome.storage.local.set({ [WHATS_NEW_080_KEY]: { from: previousVersion, at: Date.now() } })
}

/** 9. (0.9.0) An update from before 0.9.0 marks this computer for the 0.9.0 what's-new note. */
async function markWhatsNew090(previousVersion: string): Promise<void> {
  if (compareVersions(previousVersion, '0.9.0') >= 0) return
  await chrome.storage.local.set({ [WHATS_NEW_090_KEY]: { from: previousVersion, at: Date.now() } })
}

/** 11. (0.9.7) An update from before 0.9.7 marks this computer for the 0.9.7 what's-new note. */
async function markWhatsNew097(previousVersion: string): Promise<void> {
  if (compareVersions(previousVersion, '0.9.7') >= 0) return
  await chrome.storage.local.set({ [WHATS_NEW_097_KEY]: { from: previousVersion, at: Date.now() } })
}

/** 13. (0.9.15) An update from before 0.9.15 marks this computer for the 0.9.15 what's-new note. */
async function markWhatsNew0915(previousVersion: string): Promise<void> {
  if (compareVersions(previousVersion, '0.9.15') >= 0) return
  await chrome.storage.local.set({ [WHATS_NEW_0915_KEY]: { from: previousVersion, at: Date.now() } })
}

/** 14. (0.9.16) An update from before 0.9.16 marks this computer for the 0.9.16 what's-new note. */
async function markWhatsNew0916(previousVersion: string): Promise<void> {
  if (compareVersions(previousVersion, '0.9.16') >= 0) return
  await chrome.storage.local.set({ [WHATS_NEW_0916_KEY]: { from: previousVersion, at: Date.now() } })
}

// Keep in sync with TRIAL and KEY in src/lib/pro.ts.
const TRIAL_KEY = 'proTrial'
const PRO_KEY = 'proKey'
/** How long the install step waits for the company policy before it counts as none. */
const INSTALL_POLICY_WAIT_MS = 10_000

/**
 * 10. (0.9.2) The reverse trial: a fresh install starts the 14-day Pro trial by itself, marked auto,
 *     unless the company locks Pro or sync already holds a trial or a key (reverseTrialOnInstall).
 *     Nothing waits for it, so it can wait for the policy itself (readLocks reads the test override
 *     from storage.local here) and read sync after that, which also gives Chrome sync a moment to
 *     bring over a trial or a key from this profile's other computers. Open tabs pick the trial up
 *     as it lands (pro.ts).
 */
async function startReverseTrial(): Promise<void> {
  if (!REVERSE_TRIAL) return
  const locks = await readLocks({ waitMs: INSTALL_POLICY_WAIT_MS })
  const synced = await chrome.storage.sync.get([TRIAL_KEY, PRO_KEY])
  if (!reverseTrialOnInstall({ lockPro: locks.pro, trial: synced[TRIAL_KEY], key: synced[PRO_KEY] })) return
  await chrome.storage.sync.set({ [TRIAL_KEY]: { startedAt: Date.now(), auto: true } })
}

/**
 * 12. A fresh install's marks. FRESH_KEY brings the "Keep it" pill. 0.9.9: REVEAL_KEY opens the first
 *     new tabs on the reveal, a preview of the board the person's own bookmarks make.
 *     0.9.14: only in the reveal arm (firstRunArm in lib/revealPlan.ts: even US Pacific install
 *     dates, or everyone when REVEAL_SPLIT says so). The welcome arm gets no reveal mark, so its
 *     empty board is the welcome screen with the pill. This is the only place the arm is decided:
 *     the mark, set or not, is the arm from here on.
 */
async function markInstall(at: number): Promise<FirstRunArm> {
  const arm = firstRunArm(at)
  const now = Date.now()
  if (arm === 'reveal') {
    await chrome.storage.local.set({ [FRESH_KEY]: now, [REVEAL_KEY]: now })
  } else {
    await chrome.storage.local.set({ [FRESH_KEY]: now })
    await chrome.storage.local.remove(REVEAL_KEY)
  }
  return arm
}

chrome.runtime.onInstalled.addListener(({ reason, previousVersion }) => {
  // 4. (0.7.0) An update from a version before Pro marks an early user: to-do lists stay free
  //    and Pro costs the early price. The mark syncs, so their other computers know too.
  //    An update never starts the trial (0.9.2): the reverse trial is for new installs only.
  if (reason === chrome.runtime.OnInstalledReason.UPDATE) {
    if (previousVersion && compareVersions(previousVersion, PRO_VERSION) < 0) {
      void chrome.storage.sync.set({ [EARLY_KEY]: { from: previousVersion, at: Date.now() } }).catch(() => {})
    }
    if (previousVersion) void keepOldBoardLooks(previousVersion).catch(() => {})
    if (previousVersion) void markWhatsNew080(previousVersion).catch(() => {})
    if (previousVersion) void markWhatsNew090(previousVersion).catch(() => {})
    if (previousVersion) void markWhatsNew097(previousVersion).catch(() => {})
    if (previousVersion) void markWhatsNew0915(previousVersion).catch(() => {})
    if (previousVersion) void markWhatsNew0916(previousVersion).catch(() => {})
    return
  }
  if (reason !== chrome.runtime.OnInstalledReason.INSTALL) return
  void markInstall(Date.now()).then(() => chrome.tabs.create({}))
  void startReverseTrial().catch(() => {})
  // Give Pro, get Pro: a friend's invite page, still open from before the install, loads again and
  // can now hand its code over (lib/refHandoff.ts).
  if (!IS_FIREFOX) void reloadRefPages().catch(() => {})
})

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return
  if (msg?.type === 'bankruptcy') {
    // 0.9.9: `keepTab` (the first-run reveal) keeps the asking tab, which shows the certificate itself.
    const keepTabId = msg.keepTab === true && typeof sender.tab?.id === 'number' ? sender.tab.id : undefined
    declareBankruptcy({ keepTabId }).then((b) => reply(b ?? { tabs: 0 }), (err) => reply({ error: String(err) }))
    return true
  }
  // 5. (0.7.0) Auto-archive, asked for by a new tab when Pro is on (lib/autoArchive.ts).
  if (msg?.type === 'archive' && typeof msg.afterMs === 'number' && msg.afterMs > 0) {
    archiveIdleTabs(msg.afterMs).then(reply, (err) => reply({ error: String(err) }))
    return true
  }
  // 13. (0.9.16) A tab race, from the popup or the command bar (lib/race.ts). The race and its speed can
  //     be picked in unpacked builds only, for the tests.
  if (msg?.type === 'race' && typeof msg.windowId === 'number') {
    isDevBuildSettled()
      .then((dev) => raceTabs(msg.windowId, dev ? { seed: msg.seed, pace: msg.pace } : {}))
      .then(reply, (err) => reply({ error: err instanceof Error ? err.message : String(err) }))
    return true
  }
  // 6. (0.8.0) Go links, asked by the e2e suite and anything else of ours that wants the same answer.
  if (msg?.type === 'go-suggest' && typeof msg.text === 'string') {
    loadGo(!!msg.fresh).then((entries) => reply(goSuggestions(msg.text, entries)), (err) => reply({ error: String(err) }))
    return true
  }
  if (msg?.type === 'go-open' && typeof msg.text === 'string') {
    openGo(msg.text, 'newForegroundTab', !!msg.fresh).then(reply, (err) => reply({ error: String(err) }))
    return true
  }
  // Undo of a delete (0.9.16): written from here, so it finishes even when the tab that asked is closed.
  if (msg?.type === UNDO_MESSAGE && msg.snapshot) {
    recreateNode(msg.snapshot as NodeSnapshot).then(reply, (err) => reply({ error: err instanceof Error ? err.message : String(err) }))
    return true
  }
  // 7. (0.8.0) The e2e suite plays an update from an older version here: the same step the
  //    update runs. Unpacked builds only (a store build always has an update_url; in Firefox, a
  //    temporary add-on: platform.ts). `whatsNew: true` also plays the what's-new mark, which the
  //    other update tests leave out (`whatsNew090`, `whatsNew097`, `whatsNew0915` and `whatsNew0916`
  //    play those notes' marks).
  if (msg?.type === 'e2e-updated-from' && typeof msg.previousVersion === 'string' && (IS_FIREFOX || isDevBuild())) {
    isDevBuildSettled()
      .then((dev) => {
        if (!dev) throw new Error('not a development build')
        return Promise.all([
          keepOldBoardLooks(msg.previousVersion),
          msg.whatsNew === true ? markWhatsNew080(msg.previousVersion) : null,
          msg.whatsNew090 === true ? markWhatsNew090(msg.previousVersion) : null,
          msg.whatsNew097 === true ? markWhatsNew097(msg.previousVersion) : null,
          msg.whatsNew0915 === true ? markWhatsNew0915(msg.previousVersion) : null,
          msg.whatsNew0916 === true ? markWhatsNew0916(msg.previousVersion) : null,
        ])
      })
      .then(() => reply({ ok: true }), (err) => reply({ error: String(err) }))
    return true
  }
  // 12. (0.9.14) The e2e suite plays an install at a given moment here: the same marks the install
  //     step writes, without the new tab. Unpacked builds only.
  if (msg?.type === 'e2e-installed-at' && typeof msg.at === 'number' && (IS_FIREFOX || isDevBuild())) {
    isDevBuildSettled()
      .then((dev) => {
        if (!dev) throw new Error('not a development build')
        return markInstall(msg.at)
      })
      .then((arm) => reply({ arm, split: REVEAL_SPLIT }), (err) => reply({ error: String(err) }))
    return true
  }
  if (msg?.type !== 'stash' || typeof msg.windowId !== 'number') return
  stashWindow(msg.windowId, { close: !!msg.close }).then(reply, (err) => reply({ error: String(err) }))
  return true // reply comes later
})

// 6. (0.8.0) Shared stacks: getstackboard.com/s asks whether Stackboard is here, then adds a
//    stack (the person confirms in a Stackboard tab) or opens its links (lib/shareWorker.ts).
//    Firefox has no externally_connectable: no web page could reach these, only other add-ons, so
//    nothing listens there.
if (!IS_FIREFOX) {
  chrome.runtime.onMessageExternal.addListener(onShareMessage)
  // The thanks page after a Pro purchase hands the buyer's key over (lib/proHandoff.ts).
  chrome.runtime.onMessageExternal.addListener(onProMessage)
  // Give Pro, get Pro: getstackboard.com/r/<code> hands a friend's code over (lib/refHandoff.ts).
  chrome.runtime.onMessageExternal.addListener(onRefMessage)
}
// Auto-archive (0.7.0): needs to know when each tab was left, because Chrome's lastAccessed only
//    moves when a tab comes on screen (lib/tabSeen.ts). Session storage, this computer only, and
//    since 0.8.0 only while auto-archive is on: for everyone else a tab switch writes nothing.
void startTabSeen().catch(() => {})
chrome.tabs.onActivated.addListener(({ tabId, windowId }) => void noteActivated(tabId, windowId).catch(() => {}))
chrome.tabs.onRemoved.addListener((tabId) => void forgetTab(tabId).catch(() => {}))

chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== 'stash-window') return
  void (async () => {
    const windowId = tab?.windowId ?? (await chrome.windows.getLastFocused()).id
    if (typeof windowId === 'number') await stashWindow(windowId, { close: true })
  })()
})

// 6. (0.8.0, Teams T6) Go links: "go jira" in the address bar. Names from the company's policy
//    come first, then every link on the board and in the company spaces, by title. The board is
//    read again at most every 15 s, so typing stays quick.
const GO_FRESH_MS = 15_000
let goCache: { at: number; entries: GoEntry[] } | null = null

async function loadGo(fresh = false): Promise<GoEntry[]> {
  if (!fresh && goCache && Date.now() - goCache.at < GO_FRESH_MS) return goCache.entries
  const [own, company] = await Promise.all([readTree().catch(() => null), readCompany().catch(() => null)])
  const entries = goEntries(company?.config.goLinks ?? [], [...(company?.spaces ?? []), ...(own?.spaces ?? [])])
  goCache = { at: Date.now(), entries }
  return entries
}

/**
 * Opens a picked suggestion (its address) or the best match for the words. With no match the words
 * go to the person's own default search engine, as if typed without "go" (the `search` permission,
 * which adds no install warning).
 */
async function openGo(text: string, disposition: string, fresh = false): Promise<{ url?: string; searched?: string }> {
  const t = text.trim()
  let url: string | null = null
  if (looksLikeUrl(t)) url = t
  else if (t) url = rankGo(t, await loadGo(fresh), 1)[0]?.url ?? null
  if (!url && t) {
    await chrome.search.query({ text: t, disposition: searchDisposition(disposition) as chrome.search.Disposition })
    return { searched: t }
  }
  url ??= chrome.runtime.getURL('newtab.html')
  if (disposition === 'newForegroundTab') await chrome.tabs.create({ url, active: true })
  else if (disposition === 'newBackgroundTab') await chrome.tabs.create({ url, active: false })
  else await chrome.tabs.update({ url })
  return { url }
}

// Firefox shows descriptions as plain text (no <match> styling, no %s), so they go there without markup.
const omniboxSuggestions = (text: string, entries: GoEntry[]) => {
  const s = goSuggestions(text, entries)
  return IS_FIREFOX ? s.map((x) => ({ ...x, description: plainDescription(x.description) })) : s
}
chrome.omnibox?.setDefaultSuggestion({ description: defaultGoDescription(IS_FIREFOX) })
chrome.omnibox?.onInputChanged.addListener((text, suggest) => {
  void loadGo().then((entries) => suggest(omniboxSuggestions(text, entries)), () => suggest([]))
})
chrome.omnibox?.onInputEntered.addListener((text, disposition) => {
  void openGo(text, disposition).catch(() => {})
})
// A policy change (the admin edits the company board) reaches the worker too: watchCompany also
// forgets company.ts's read of managed storage, which the worker would otherwise keep for good.
watchCompany(() => (goCache = null))
chrome.bookmarks.onChanged.addListener(() => (goCache = null))
chrome.bookmarks.onCreated.addListener(() => (goCache = null))
chrome.bookmarks.onRemoved.addListener(() => (goCache = null))
