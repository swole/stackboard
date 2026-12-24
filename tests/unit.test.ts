import { displayTitle, splitTitle } from '../src/lib/title'
import { raceTests } from './raceTests'
import { urlKey, buildIndex, findOpenTab, sameIndex } from '../src/lib/openTabs'
import { parseBookmarkTitle, parseSpaceTitle } from '../src/lib/icon'
import { monogram } from '../src/lib/favicon'
import { planFolder, isImportableUrl, countPlanned, type FolderNode } from '../src/lib/importPlan'
import { installedAt, ratingAnswered, shouldAskForRating } from '../src/lib/onboarding'
import { STARTER_PACKS } from '../src/lib/starterPacks'
import { batchFlags } from '../src/lib/fresh'
import { bankruptcyStackTitle, bankruptcyWindows, certificateText, planSelected, planStash, staysNote } from '../src/lib/stashPlan'
import { ARCHIVE_AFTER, archiveStackTitle, archivedNote, isIdle, parseArchiveAfter, planArchive } from '../src/lib/archivePlan'
import { tracksTabs } from '../src/lib/tabSeen'
import { WHATS_NEW_SHOWS, pickWhatsNew, proNoteText, showProLine, stillPending, whatsNew080 } from '../src/lib/whatsNewPlan'
import {
  UNUSED_MS,
  checkTargets,
  countingNote,
  duplicatesSummary,
  extraCopies,
  findDuplicates,
  findUnused,
  groupBySite,
  isCheckable,
  isUnused,
  lastOpened,
  locationLabel,
  looksOffline,
  normalizeUrl,
  openedWords,
  readCheckError,
  removeButtonLabel,
  secondProbe,
  siteOf,
  skippedNote,
  stillCounting,
  unreachableLinks,
  unusedSummary,
  type CleanLink,
} from '../src/lib/cleanupPlan'
import {
  BLUR_MAX,
  DEFAULT_APPEARANCE,
  DIM_MAX,
  PALETTES,
  PALETTE_TOKENS,
  bootMirror,
  mergeAppearance,
  onlyScheme,
  parseAppearance,
  resolveScheme,
  settingsFromMirror,
  variantName,
} from '../src/lib/appearance'
import { spaceIndexForKey } from '../src/lib/shortcuts'
import {
  SNAPSHOT_KEEP_SHRUNK,
  countBackup,
  countSpace,
  countsText,
  dayKey,
  dayLabel,
  isEmptyBoard,
  keysToPrune,
  parseSnapshot,
  restoredName,
  shortDay,
  sortSnapshots,
  summaryLine,
  type Snapshot,
} from '../src/lib/snapshotPlan'
import type { BookmarkBackup } from '../src/lib/types'
import { UNINSTALL_PAGE, uninstallUrl } from '../src/lib/uninstall'
import {
  ORPHAN_GRACE_MS,
  TODO_MAX_ITEMS,
  TODO_MAX_TEXT,
  TodoFullError,
  addItem,
  cleanText,
  clearDone,
  countOpen,
  editItem,
  emptyList,
  listBytes,
  moveItem,
  newTodoId,
  ordered,
  parseList,
  planSweep,
  removeItem,
  restoreItem,
  todoIdFromUrl,
  todoKey,
  todoMarkerUrl,
  toggleItem,
  dueBytes,
  mergeDue,
  parseDue,
  splitDue,
  todoDueKey,
  type TodoList,
} from '../src/lib/todoPlan'
import {
  addDays,
  checkItem,
  countDue,
  dueForBackup,
  dueFromBackup,
  dueLabel,
  dueToday,
  isDue,
  isOverdue,
  localDay,
  nextDue,
  parseDay,
  quickDay,
  setDue,
  setRepeat,
  spokenDue,
  stepDue,
  unrollItem,
} from '../src/lib/duePlan'
import { fewAtOnce, glyphOf } from '../src/lib/favicon'
import {
  CHECKOUT,
  FOUNDING_ENDS,
  OFFLINE_GRACE_MS,
  PRO_BENEFIT_ID,
  PRO_CUTOFF,
  RECHECK_MS,
  canMakeTodo,
  decideEarlyTodo,
  keepsTodoFree,
  readEarlyTodo,
  checkoutPlan,
  checkoutUrl,
  cleanKey,
  compareVersions,
  hasPro,
  isEarlyUser,
  maskKey,
  keepsHeldKey,
  needsCheck,
  priceLabel,
  proState,
  readActivation,
  readValidation,
  trialDaysLeft,
  CHECKOUT_PENDING_MS,
  checkoutPending,
  currentPeriodEnd,
  daysAgo,
  money,
  proCard,
  readSub,
  shortDate,
} from '../src/lib/proPlan'
import {
  COMPANY_EMOJI,
  DISMISSED_MAX,
  LIMITS as MANAGED_LIMITS,
  addDismissed,
  companyLabel,
  companySpaces,
  isEmptyConfig,
  managedFolderSpace,
  parseAnnouncement,
  parseDismissed,
  parseManagedConfig,
  safeUrl,
  showAnnouncement,
  textHash,
  ONBOARDING_MS,
  anyLock,
  arrangeOnboarding,
  cleanGoName,
  onboardingActive,
  parseBrand,
  parseGoLinks,
  parseLocks,
} from '../src/lib/managedPlan'
import { escapeXml, goDescription, goEntries, goSuggestions, looksLikeUrl, rankGo, readSearchHash, searchDisposition, searchHash } from '../src/lib/goLinks'
import { policyAccentFromMirror } from '../src/lib/appearance'
import { REVEAL_COPY, REVEAL_LOOKS, REVEAL_MIN_LINKS, REVEAL_SPACE, decorateForReveal, pickRevealSource, previewOf, revealDue, revealWorthIt, stackEmoji, tabsLine } from '../src/lib/revealPlan'
import {
  MAX_LINKS as SHARE_MAX_LINKS,
  MAX_SHARE_URL,
  MAX_TITLE as SHARE_MAX_TITLE,
  SHARE_PAGE,
  bytesToBase64Url,
  cleanText as shareCleanText,
  decodeShare,
  deflate,
  encodeShare,
  isShareableUrl,
  parsePayload as parseSharePayload,
  shareNote,
  toPayload as sharePayload,
} from '../src/lib/sharePlan'
import { decodeShare as pageDecodeShare, isShareableUrl as pageIsShareableUrl, monogram as pageMonogram } from '../site/s/share-core.js'
import palettesCss from '../src/styles/palettes.css'
import { contrastRatio, gradientStops, mix, over, readPalettes } from './contrast'
import msgEn from '../public/_locales/en/messages.json'
import msgEs from '../public/_locales/es/messages.json'
import msgPtBR from '../public/_locales/pt_BR/messages.json'
import msgDe from '../public/_locales/de/messages.json'
import msgFr from '../public/_locales/fr/messages.json'
import msgIt from '../public/_locales/it/messages.json'
import msgJa from '../public/_locales/ja/messages.json'
import msgKo from '../public/_locales/ko/messages.json'
import msgZhCN from '../public/_locales/zh_CN/messages.json'
import msgId from '../public/_locales/id/messages.json'
import msgTr from '../public/_locales/tr/messages.json'
import msgRu from '../public/_locales/ru/messages.json'
import msgUk from '../public/_locales/uk/messages.json'
import msgPl from '../public/_locales/pl/messages.json'
import msgNl from '../public/_locales/nl/messages.json'
import msgCs from '../public/_locales/cs/messages.json'
import msgSv from '../public/_locales/sv/messages.json'
import msgRo from '../public/_locales/ro/messages.json'
import msgVi from '../public/_locales/vi/messages.json'
import msgZhTW from '../public/_locales/zh_TW/messages.json'
import msgTh from '../public/_locales/th/messages.json'

let fails = 0
function eq(label: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) fails++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`)
}

// displayTitle
eq('figma suffix', displayTitle('Digital Guidelines – Figma', 'https://www.figma.com/file/x'), 'Digital Guidelines')
eq('jira suffix', displayTitle('[RNA-3641] Prod-UI-login fails - Jira', 'https://acme.atlassian.net/browse/RNA-3641'), '[RNA-3641] Prod-UI-login fails')
eq('hyphenated word untouched', displayTitle('Prod-UI-login', 'https://www.figma.com/x'), 'Prod-UI-login')
eq('google sheets', displayTitle('Budget 2026 - Google Sheets', 'https://docs.google.com/spreadsheets/d/x'), 'Budget 2026')
eq('github middle dot', displayTitle('owner/repo: desc \u00b7 GitHub', 'https://github.com/owner/repo'), 'owner/repo: desc')
eq('generic site name', displayTitle('Pricing - Stripe', 'https://stripe.com/pricing'), 'Pricing')
eq('subdomain word kept', displayTitle('Notes - Home', 'https://home.example.com'), 'Notes - Home')
eq('confluence keeps space name', displayTitle('A - B - Confluence', 'https://x.atlassian.net/wiki'), 'A - B')
eq('bare app title', displayTitle('Figma', 'https://figma.com'), 'Figma')
eq('foreign suffix kept', displayTitle('Roadmap - Figma', 'https://example.com'), 'Roadmap - Figma')
eq('sharepoint word online', displayTitle('Q3 plan - Microsoft Word Online', 'https://contoso.sharepoint.com/x'), 'Q3 plan')
eq('filename untouched', displayTitle('LoyaltyCombined.pptx', 'https://contoso.sharepoint.com/x'), 'LoyaltyCombined.pptx')
eq('bad url', displayTitle('Thing - Stripe', 'not a url'), 'Thing - Stripe')

// splitTitle
eq('split long', splitTitle('ABC Rewards Experience Design v2'), ['ABC Rewards Experience', ' Design v2'])
eq('short kept', splitTitle('Short title'), ['Short title', ''])
eq('no spaces', splitTitle('Supercalifragilisticexpialidocious-no-spaces'), ['Supercalifragilisticexpialidocious-no-spaces', ''])
eq('japanese', splitTitle('フィードバックシート・テンプレート 2026年度版'), ['フィードバックシート・テンプレート', ' 2026年度版'])
eq('long last word', splitTitle('Something something Internationalization'), ['Something something Internationalization', ''])
eq('join is lossless', splitTitle('UI Introduction - Digital Guidelines').join(''), 'UI Introduction - Digital Guidelines')

// emoji prefix
eq('emoji icon', parseBookmarkTitle('💎 Crown Jewel'), { emoji: '💎', text: 'Crown Jewel' })
eq('zwj emoji', parseBookmarkTitle('👨‍👩‍👧 Family'), { emoji: '👨‍👩‍👧', text: 'Family' })
eq('no emoji', parseBookmarkTitle('Crown Jewel'), { emoji: null, text: 'Crown Jewel' })
eq('emoji only', parseBookmarkTitle('💎'), { emoji: null, text: '💎' })
eq('digit not emoji', parseBookmarkTitle('1 Password'), { emoji: null, text: '1 Password' })

// monogram
eq('monogram letter', monogram('crown jewel', 'https://intra.example/x').letter, 'C')
eq('monogram skips punctuation', monogram('[RNA] ticket', 'https://a.b').letter, 'R')
eq('same host same tint', monogram('A', 'https://x.io/1').bg === monogram('B', 'https://x.io/2').bg, true)

// open tab matching
const tab = (id: number, url: string, lastAccessed = id) => ({ id, windowId: 1, url, lastAccessed }) as chrome.tabs.Tab
const idx = buildIndex([
  tab(1, 'https://figma.com/design/abc/File?node-id=12-3&t=zz'),
  tab(2, 'https://slack.com/client/T1'),
  tab(3, 'https://example.com/a/'),
  tab(4, 'https://contoso.sharepoint.com/:p:/r/sites/x/_layouts/15/Doc.aspx?sourcedoc=%7BAAA%7D&file=A.pptx'),
  tab(5, 'https://www.youtube.com/watch?v=1&t=30'),
  tab(6, 'chrome://newtab/'),
  tab(7, 'https://example.com/a', 100),
])
const hit = (u: string) => findOpenTab(idx, u)?.id ?? null
eq('figma ignores node-id', hit('https://www.figma.com/design/abc/File?node-id=0-1'), 1)
eq('root bookmark matches host', hit('https://slack.com/'), 2)
eq('deep bookmark needs exact', hit('https://slack.com/intl/en-sg/pricing'), null)
eq('trailing slash + most recent', hit('https://example.com/a'), 7)
eq('hash ignored', hit('http://example.com/a#section'), 7)
eq('sharepoint other doc no match', hit('https://contoso.sharepoint.com/:p:/r/sites/x/_layouts/15/Doc.aspx?sourcedoc=%7BBBB%7D&file=B.pptx'), null)
eq('sharepoint same doc', hit('https://contoso.sharepoint.com/:p:/r/sites/x/_layouts/15/Doc.aspx?file=A.pptx&sourcedoc=%7BAAA%7D'), 4)
eq('youtube other video', hit('https://youtube.com/watch?v=2'), null)
eq('youtube same video ignores t', hit('https://youtube.com/watch?v=1'), 5)
eq('non-http never matches', urlKey('chrome://settings'), null)
// unchanged tab set: no redraw (B4)
const idx2 = buildIndex([tab(1, 'https://slack.com/client/T1', 50), tab(2, 'https://example.com/a', 60)])
eq('same tabs, newer lastAccessed', sameIndex(idx2, buildIndex([tab(1, 'https://slack.com/client/T1', 90), tab(2, 'https://example.com/a', 95)])), true)
eq('new tab changes index', sameIndex(idx2, buildIndex([tab(1, 'https://slack.com/client/T1'), tab(2, 'https://example.com/a'), tab(3, 'https://x.io/')])), false)
eq('navigated tab changes index', sameIndex(idx2, buildIndex([tab(1, 'https://slack.com/client/T1'), tab(2, 'https://example.com/b')])), false)
eq('null never same', sameIndex(null, idx2), false)

// import planner (0.4.0)
const bar: FolderNode = {
  id: '1',
  title: 'Bookmarks bar',
  children: [
    { id: 'a', title: 'Gmail', url: 'https://mail.google.com/' },
    { id: 'b', title: 'Bookmarklet', url: 'javascript:alert(1)' },
    {
      id: 'c',
      title: 'Work',
      children: [
        { id: 'd', title: 'Jira', url: 'https://jira.example.com/' },
        { id: 'e', title: 'Clients', children: [{ id: 'f', title: '  ', url: 'https://acme.example.com/' }] },
        { id: 'g', title: 'Empty', children: [] },
      ],
    },
    { id: 'h', title: 'Only folders', children: [{ id: 'i', title: 'Deep', children: [{ id: 'j', title: 'Deep link', url: 'http://deep.example.com/' }] }] },
    { id: 'k', title: 'Settings', url: 'chrome://settings' },
    { id: 'x', title: 'Stackboard', children: [{ id: 'y', title: 'Ours', url: 'https://ours.example.com/' }] },
  ],
}
const plan = planFolder(bar, { name: 'Bookmarks bar', emoji: '⭐', looseTitle: 'On the bar', exclude: new Set(['x']) })
// 0.8.0: a folder in the source is a stack; folders below that stay folders inside it (they were path-named stacks).
eq('plan: folders straight in the source become stacks', plan.space.stacks.map((s) => s.title), ['On the bar', 'Work', 'Only folders'])
eq('plan: deeper folders stay nested in their stack, empty ones go', plan.space.stacks.map((s) => (s.folders ?? []).map((f) => `${f.title}:${f.links.length}`)), [[], ['Clients:1'], ['Deep:1']])
eq('plan: a stack can hold only folders', plan.space.stacks[2].links, [])
eq('plan: counts links', [plan.links, countPlanned(plan.space)], [4, 4])
eq('plan: skips bookmarklets and chrome pages', plan.skipped, 2)
eq('plan: blank title falls back to the url', plan.space.stacks[1].folders?.[0].links[0].title, 'https://acme.example.com/')
eq('plan: never copies Stackboard into itself', JSON.stringify(plan.space).includes('ours'), false)
eq('plan: empty folder gives no stacks', planFolder({ id: 'z', title: 'Z', children: [] }, { name: 'Z', emoji: '📁', looseTitle: 'Links' }).space.stacks, [])
eq('importable: http', isImportableUrl('http://a.b/'), true)
eq('importable: HTTPS', isImportableUrl('HTTPS://A.B'), true)
eq('importable: javascript', isImportableUrl('javascript:void(0)'), false)
eq('importable: file', isImportableUrl('file:///C:/x.html'), false)
eq('importable: bare scheme', isImportableUrl('https://'), false)

// 0.9.16: with Stackboard allowed in Incognito, a private window's tabs were saved into synced bookmarks and closed
eq(
  'bankruptcy: the window in front first, and private windows left alone',
  bankruptcyWindows([{ id: 1, incognito: false }, { id: 2, incognito: true }, { incognito: false }, { id: 4, incognito: false }], 4).map((w) => w.id),
  [4, 1],
)

// one-time rating ask (0.4.0; sooner, with happy moments, in 0.4.1)
const DAY = 86400000
const now = 1_800_000_000_000
const ask = { opens: 25, firstSeen: now - 3 * DAY, now, answered: false, links: 5 }
eq('rating: a plain new tab asks after 3 days and 25 tabs', shouldAskForRating(ask), true)
eq('rating: a plain new tab waits for 25 tabs', shouldAskForRating({ ...ask, opens: 24 }), false)
eq('rating: a happy moment asks from 15 tabs', shouldAskForRating({ ...ask, opens: 15, trigger: 'win' }), true)
eq('rating: not before 15 tabs, even after a win', shouldAskForRating({ ...ask, opens: 14, trigger: 'win' }), false)
eq('rating: not before 3 days', shouldAskForRating({ ...ask, firstSeen: now - 2 * DAY, trigger: 'win' }), false)
eq('rating: never twice', shouldAskForRating({ ...ask, answered: true }), false)
// 0.9.16: left unanswered it used to come back on every new tab for good
eq('rating: an ask nobody answers stops after three new tabs', [0, 1, 2, 3, 9].map((shows) => ratingAnswered(null, shows)), [false, false, false, true, true])
eq('rating: an answer retires it at once', [ratingAnswered('rated', 0), ratingAnswered('dismissed', 1)], [true, true])
eq('rating: not on an empty board', shouldAskForRating({ ...ask, links: 0 }), false)
// 0.5.3: a milestone (saved certificate, third stash) asks after one day at any tab count
const ms = { ...ask, opens: 1, firstSeen: now - 1 * DAY, trigger: 'milestone' as const }
eq('rating: a milestone asks after one day', shouldAskForRating(ms), true)
eq('rating: a milestone waits for the first day', shouldAskForRating({ ...ms, firstSeen: now - DAY / 2 }), false)
eq('rating: a milestone never asks twice', shouldAskForRating({ ...ms, answered: true }), false)
eq('rating: a milestone needs links on the board', shouldAskForRating({ ...ms, links: 0 }), false)
eq('install date: an older Stackboard folder counts', installedAt(now, now - 90 * DAY), now - 90 * DAY)
eq('install date: a newer folder never moves it later', installedAt(now - 5 * DAY, now), now - 5 * DAY)
eq('install date: no folder date keeps the first tab', installedAt(now, undefined), now)

// starter packs (0.4.0)
eq('packs: every link is http(s)', STARTER_PACKS.every((p) => p.stacks.every((s) => s.links.every((l) => isImportableUrl(l.url)))), true)
eq('packs: unique ids', new Set(STARTER_PACKS.map((p) => p.id)).size, STARTER_PACKS.length)
eq('batch: one save stays news', batchFlags([1000]), [false])
eq('batch: saves minutes apart stay news', batchFlags([0, 120000, 240000]), [false, false, false])
eq('batch: an import stays quiet', batchFlags([5000, 5004, 5010]), [true, true, true])
eq('batch: a later save next to an import is news', batchFlags([5000, 5004, 90000]), [true, true, false])
eq('stays: one browser page', staysNote(0, 1), '1 browser page stays open.')
eq('stays: one pinned tab', staysNote(1, 0), '1 pinned tab stays open.')
eq('stays: two browser pages', staysNote(0, 2), '2 browser pages stay open.')
eq('stays: pinned and browser', staysNote(1, 1), '1 pinned tab and 1 browser page stay open.')
eq('stays: nothing', staysNote(0, 0), '')
eq('batch: unknown dates never batch', batchFlags([undefined, undefined]), [false, false])
// stash this window (0.4.0)
const strip = [
  { id: 1, url: 'https://a.example/', title: 'A', groupId: -1 },
  { id: 2, url: 'chrome://newtab/', title: 'New Tab', groupId: -1 },
  { id: 3, url: 'https://b.example/', title: 'B', groupId: 7 },
  { id: 4, url: 'https://c.example/', title: '', groupId: 7 },
  { id: 5, url: 'https://pinned.example/', title: 'P', pinned: true, groupId: -1 },
  { id: 6, url: 'https://a.example/', title: 'A again', groupId: -1 },
  { id: 7, url: 'https://d.example/', title: 'D', groupId: 9 },
]
const sp = planStash(strip, new Map([[7, 'Research'], [9, ' ']]), 'Stashed now')
eq('stash: stacks follow the tab strip', sp.stacks.map((s) => s.title), ['Stashed now', 'Research', 'Tab group'])
eq('stash: a url open twice is saved once', sp.stacks[0].links.map((l) => l.title), ['A'])
eq('stash: untitled tab falls back to url', sp.stacks[1].links[1].title, 'https://c.example/')
eq('stash: closes every saved tab, duplicates too', sp.tabIds, [1, 3, 4, 6, 7])
eq('stash: pinned and browser pages stay', [sp.links, sp.skipped, sp.pinned], [4, 1, 1])
eq('stash: nothing to save', planStash([{ id: 1, url: 'chrome://newtab/' }], new Map(), 'x').links, 0)
eq('stash: a tab still loading is saved by where it is headed', planStash([{ id: 1, url: '', pendingUrl: 'https://slow.example/' }], new Map(), 'x').tabIds, [1])
// 0.5.2: save selected tabs (C1)
const sel = planSelected([
  { id: 1, url: 'https://a.example/', title: 'A' },
  { id: 2, url: 'chrome://settings/', title: 'Settings' },
  { id: 3, url: 'https://b.example/', title: '  ', pinned: true },
  { id: 4, url: 'https://a.example/', title: 'A twice' },
  { id: 5, url: 'about:blank', title: '' },
  { id: 6, url: '', pendingUrl: 'https://slow.example/', title: 'Slow' },
  { id: 7, url: 'file:///C:/notes.txt', title: 'Notes' },
])
eq('selected: web pages saved in strip order', sel.links.map((l) => l.url), ['https://a.example/', 'https://b.example/', 'https://slow.example/'])
eq('selected: browser, about: and file: pages are skipped', sel.skipped, 3)
eq('selected: a pinned tab someone selected is saved', sel.links.some((l) => l.url === 'https://b.example/'), true)
eq('selected: a blank title falls back to the url', sel.links[1].title, 'https://b.example/')
eq('selected: a url selected twice is saved once, first title wins', sel.links[0].title, 'A')
eq('selected: nothing saveable', planSelected([{ url: 'chrome://newtab/' }, { url: 'chrome-extension://x/popup.html' }]), { links: [], skipped: 2 })
// 0.5.1: tab bankruptcy
const cert = certificateText({ tabs: 312, windows: 3, saved: 290, at: Date.UTC(2026, 9, 8, 12) })
eq('bankruptcy: headline counts closed tabs', cert.headline, '312 tabs discharged')
eq('bankruptcy: detail names windows and saved links', cert.detail, 'October 8, 2026 across 3 windows. All 290 links saved as bookmarks.')
eq('bankruptcy: one window, no window count', certificateText({ tabs: 1, windows: 1, saved: 1, at: Date.UTC(2026, 9, 8, 12) }).share, 'I declared tab bankruptcy: 1 tab discharged. Nothing lost, all saved as bookmarks.')
eq('bankruptcy: thousands get a separator', certificateText({ tabs: 1204, windows: 2, saved: 1100, at: 0 }).headline, '1,204 tabs discharged')
eq('bankruptcy: first window keeps the plain label', bankruptcyStackTitle('Tab bankruptcy Oct 8', 0), 'Tab bankruptcy Oct 8')
eq('bankruptcy: later windows are numbered', bankruptcyStackTitle('Tab bankruptcy Oct 8', 2), 'Tab bankruptcy Oct 8 (window 3)')
eq('packs: no duplicate link inside a pack', STARTER_PACKS.every((p) => { const u = p.stacks.flatMap((s) => s.links.map((l) => l.url)); return new Set(u).size === u.length }), true)

// ---------- 0.5.0: the visual pack ----------

// Contrast helper, against known values.
const round2 = (n: number) => Math.round(n * 100) / 100
eq('contrast: black on white is 21:1', round2(contrastRatio('#000000', '#ffffff')), 21)
eq('contrast: a colour on itself is 1:1', contrastRatio('#cba6f7', '#cba6f7'), 1)
eq('contrast: #777 on white is 4.48:1, just under AA', round2(contrastRatio('#777777', '#ffffff')), 4.48)
eq('contrast: order does not matter', contrastRatio('#1e1e2e', '#cdd6f4') === contrastRatio('#cdd6f4', '#1e1e2e'), true)
eq('mix: half black, half white', mix('#000000', '#ffffff', 0.5), '#808080')
eq('mix: alpha laid over a colour', over('#ffffff66', '#000000'), '#666666')

// Palettes: every variant the app can pick has a full block in palettes.css.
const blocks = readPalettes(palettesCss)
const variantIds = PALETTES.flatMap((p) => [p.light && `${p.id}/light`, p.dark && `${p.id}/dark`].filter(Boolean) as string[])
eq('palettes: one CSS block per variant, no strays', blocks.map((b) => `${b.palette}/${b.scheme}`).sort(), [...variantIds].sort())
for (const b of blocks) {
  const id = `${b.palette}/${b.scheme}`
  eq(`palettes: ${id} defines every token`, PALETTE_TOKENS.filter((t) => !b.tokens.has(t)), [])
  eq(`palettes: ${id} has no unknown tokens`, [...b.tokens.keys()].filter((t) => !PALETTE_TOKENS.includes(t)), [])
}

// WCAG AA: 4.5:1 for text, 3:1 for icons, focus rings, the open dot and monogram letters.
// One documented exception: Stackboard Light keeps its original white-on-peach buttons (3.1:1,
// AA for large text only), because 0.5.0 keeps the default look as it was.
const EXCEPTIONS: Record<string, Record<string, number>> = {
  'stackboard/light': { 'on-accent/accent': 3, 'on-accent/accent-hover': 3 },
}
for (const b of blocks) {
  const id = `${b.palette}/${b.scheme}`
  // A missing token is reported above; here it just counts as a miss instead of crashing the run.
  const t = (k: string) => b.tokens.get(k) ?? '#ff00ff'
  const short = (need: number, pairs: Array<[string, string]>) =>
    pairs
      .filter(([fg, bg]) => !b.tokens.has(fg) || !b.tokens.has(bg) || contrastRatio(t(fg), t(bg)) < (EXCEPTIONS[id]?.[`${fg}/${bg}`] ?? need))
      .map(([fg, bg]) => `${fg} on ${bg} ${b.tokens.has(fg) && b.tokens.has(bg) ? round2(contrastRatio(t(fg), t(bg))) : 'missing'}`)
  const text: Array<[string, string]> = []
  for (const s of ['canvas', 'panel', 'card', 'raised']) for (const f of ['strong', 'fg', 'soft', 'muted']) text.push([f, s])
  text.push(['fg', 'sunken'], ['muted', 'sunken'], ['fg', 'hover'], ['strong', 'hover'], ['strong', 'selected'], ['strong', 'accent-soft'])
  for (const s of ['canvas', 'card', 'raised']) text.push(['accent-text', s], ['danger', s])
  text.push(['danger', 'danger-soft'])
  eq(`contrast: ${id} text clears AA on every surface`, short(4.5, text), [])
  eq(
    `contrast: ${id} buttons and toasts clear AA`,
    short(4.5, [
      ['on-accent', 'accent'], ['on-accent', 'accent-hover'], ['on-danger', 'danger-fill'], ['on-danger', 'danger-fill-hover'],
      ['on-inverse', 'inverse'], ['inverse-strong', 'inverse'], ['inverse-muted', 'inverse'], ['inverse-accent', 'inverse'],
    ]),
    [],
  )
  const marks: Array<[string, string]> = [['focus', 'card'], ['focus', 'canvas'], ['accent', 'card'], ['accent', 'panel']]
  for (const s of ['canvas', 'panel', 'card', 'raised', 'sunken']) marks.push(['faint', s])
  for (let i = 0; i < 8; i++) marks.push([`tint-${i}-fg`, `tint-${i}-bg`])
  eq(`contrast: ${id} icons, focus rings and monograms clear 3:1`, short(3, marks), [])
  const gradientMisses = [1, 2, 3].flatMap((g) => {
    if (!b.tokens.has(`gradient-${g}`)) return [`gradient-${g} missing`]
    return gradientStops(t(`gradient-${g}`)).flatMap((stop) =>
      ['strong', 'fg', 'muted'].filter((f) => contrastRatio(t(f), stop) < 4.5).map((f) => `gradient-${g} ${f} on ${stop}`),
    )
  })
  eq(`contrast: ${id} text stays AA on all three gradients`, gradientMisses, [])
}

// True black (0.5.2, C2): the canvas is pure black for OLED screens, and the panel too.
const black = blocks.find((b) => b.palette === 'black' && b.scheme === 'dark')
eq('palettes: True black has a dark block only', blocks.filter((b) => b.palette === 'black').map((b) => b.scheme), ['dark'])
eq('palettes: True black canvas and panel are #000000', [black?.tokens.get('canvas'), black?.tokens.get('panel')], ['#000000', '#000000'])
eq('palettes: True black gradients end on pure black', [1, 2, 3].map((g) => black?.tokens.get(`gradient-${g}`)?.trim().endsWith('#000000')), [true, true, true])
// 0.5.4 (F2): Tokyo Night (Night + Day), Rosé Pine (main + Dawn), Dracula (dark only, like Nord).
const schemesOf = (id: string) => blocks.filter((b) => b.palette === id).map((b) => b.scheme).sort()
eq('palettes: Tokyo Night, Rosé Pine and Dracula are listed', ['tokyonight', 'rosepine', 'dracula'].map((id) => PALETTES.some((p) => p.id === id)), [true, true, true])
eq('palettes: Tokyo Night and Rosé Pine have light and dark blocks, Dracula dark only', [schemesOf('tokyonight'), schemesOf('rosepine'), schemesOf('dracula')], [['dark', 'light'], ['dark', 'light'], ['dark']])
eq('palettes: new variants use their official base colours', [['tokyonight', 'dark'], ['tokyonight', 'light'], ['rosepine', 'dark'], ['rosepine', 'light'], ['dracula', 'dark']].map(([p, s]) => blocks.find((b) => b.palette === p && b.scheme === s)?.tokens.get('canvas')), ['#1a1b26', '#e1e2e7', '#191724', '#faf4ed', '#282a36'])
eq('scheme: variant names for the 0.5.4 palettes', [variantName('tokyonight', 'dark'), variantName('tokyonight', 'light'), variantName('rosepine', 'dark'), variantName('rosepine', 'light')], ['Tokyo Night', 'Tokyo Night Day', 'Rosé Pine', 'Rosé Pine Dawn'])
eq('scheme: Dracula is dark only, like Nord', [resolveScheme('light', 'dracula', false), resolveScheme('system', 'dracula', false), onlyScheme('dracula'), variantName('dracula', 'light')], ['dark', 'dark', 'dark', 'Dracula'])
eq('scheme: Tokyo Night and Rosé Pine follow the mode', [resolveScheme('light', 'tokyonight', true), resolveScheme('system', 'rosepine', false), onlyScheme('tokyonight'), onlyScheme('rosepine')], ['light', 'light', null, null])
eq('mirror: Dracula boots dark, Rosé Pine boots either way', [bootMirror(parseAppearance({ palette: 'dracula' })).only, bootMirror(parseAppearance({ palette: 'rosepine' })).only], ['dark', null])
eq('appearance: the 0.5.4 palettes survive storage', ['tokyonight', 'rosepine', 'dracula'].map((id) => parseAppearance({ palette: id }).palette), ['tokyonight', 'rosepine', 'dracula'])

// Appearance settings: whatever storage holds comes back complete and in range.
eq('appearance: nothing stored gives the defaults', parseAppearance(undefined), DEFAULT_APPEARANCE)
eq('appearance: junk gives the defaults', parseAppearance('dark please'), DEFAULT_APPEARANCE)
eq(
  'appearance: unknown palette, mode, density and kind fall back',
  parseAppearance({ palette: 'solarized', mode: 'dim', density: 'cosy', bg: { kind: 'video' } }),
  DEFAULT_APPEARANCE,
)
eq(
  'appearance: dim and blur are clamped',
  parseAppearance({ bg: { dim: 400, blur: -3 } }).bg,
  { ...DEFAULT_APPEARANCE.bg, dim: DIM_MAX, blur: 0 },
)
eq('appearance: blur caps at its maximum', parseAppearance({ bg: { blur: 99 } }).bg.blur, BLUR_MAX)
eq('appearance: gradient choice stays 1-3', [parseAppearance({ bg: { gradient: 0 } }).bg.gradient, parseAppearance({ bg: { gradient: 7 } }).bg.gradient, parseAppearance({ bg: { gradient: 2.4 } }).bg.gradient], [1, 3, 2])
eq('appearance: numbers stored as text still read', parseAppearance({ bg: { dim: '42', blur: ' 6 ' } }).bg, { ...DEFAULT_APPEARANCE.bg, dim: 42, blur: 6 })
eq('appearance: NaN and Infinity fall back', parseAppearance({ bg: { dim: NaN, blur: Infinity } }).bg, DEFAULT_APPEARANCE.bg)
const picked = { mode: 'dark', palette: 'nord', density: 'compact', layout: 'rows', searchBar: false, bg: { kind: 'image', gradient: 2, dim: 50, blur: 8, imageRev: 1791200000000 } }
eq('appearance: a full image setup survives a round trip', parseAppearance(JSON.parse(JSON.stringify(picked))), picked)
eq('appearance: merging a slider keeps the rest of the background', mergeAppearance(parseAppearance(picked), { bg: { dim: 20 } }).bg, { ...picked.bg, dim: 20 })
eq('appearance: merging clamps too', mergeAppearance(DEFAULT_APPEARANCE, { bg: { dim: 999 } }).bg.dim, DIM_MAX)
eq('mirror: settings survive the localStorage copy', settingsFromMirror(JSON.stringify(bootMirror(parseAppearance(picked)))), picked)
eq('mirror: a broken copy gives the defaults', [settingsFromMirror('{not json'), settingsFromMirror(null)], [DEFAULT_APPEARANCE, DEFAULT_APPEARANCE])
eq('mirror: tells the boot script when a palette has one scheme', [bootMirror(parseAppearance({ palette: 'nord' })).only, bootMirror(DEFAULT_APPEARANCE).only], ['dark', null])
eq('mirror: carries the background kind for the first frame', bootMirror(parseAppearance(picked)).bg, 'image')

// Light, dark, system.
eq('scheme: system follows the OS', [resolveScheme('system', 'catppuccin', true), resolveScheme('system', 'catppuccin', false)], ['dark', 'light'])
eq('scheme: an explicit choice beats the OS', [resolveScheme('light', 'gruvbox', true), resolveScheme('dark', 'stackboard', false)], ['light', 'dark'])
eq('scheme: Nord stays dark in light mode', [resolveScheme('light', 'nord', false), resolveScheme('system', 'nord', false), onlyScheme('nord')], ['dark', 'dark', 'dark'])
eq('scheme: True black is dark only, like Nord', [resolveScheme('light', 'black', false), resolveScheme('system', 'black', false), onlyScheme('black'), variantName('black', 'dark')], ['dark', 'dark', 'dark', 'True black'])
eq('appearance: True black survives storage', parseAppearance({ palette: 'black' }).palette, 'black')
eq('mirror: True black boots dark', bootMirror(parseAppearance({ palette: 'black' })).only, 'dark')
eq('scheme: variant names', [variantName('catppuccin', 'dark'), variantName('catppuccin', 'light'), variantName('gruvbox', 'dark'), variantName('stackboard', 'light')], ['Catppuccin Mocha', 'Catppuccin Latte', 'Gruvbox Dark', 'Stackboard Light'])

// Keys 1-9.
eq('keys: 1-9 pick spaces 0-8', ['1', '5', '9'].map(spaceIndexForKey), [0, 4, 8])
eq('keys: 0, letters and named keys do nothing', ['0', 'a', '/', 'F1', '10', ''].map(spaceIndexForKey), [null, null, null, null, null, null])

// Favicons that vanish on the opposite tone (0.5.0 flips them).
const icon = (paint: (x: number, y: number) => [number, number, number, number] | null): number[] => {
  const px: number[] = []
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px.push(...(paint(x, y) ?? [0, 0, 0, 0]))
  return px
}
const ring = (x: number, y: number) => Math.abs(Math.hypot(x - 7.5, y - 7.5) - 5) < 1.6
eq('glyph: a black mark on transparency is dark', glyphOf(icon((x, y) => (ring(x, y) ? [20, 20, 22, 255] : null))), 'dark')
eq('glyph: a white mark on transparency is light', glyphOf(icon((x, y) => (ring(x, y) ? [250, 250, 250, 255] : null))), 'light')
eq('glyph: a coloured mark is left alone', glyphOf(icon((x, y) => (ring(x, y) ? [36, 99, 235, 255] : null))), null)
eq('glyph: a full tile keeps its own background', glyphOf(icon(() => [10, 10, 10, 255])), null)
eq('monogram: the tint follows the host', [monogram('A', 'https://x.io/1').tint === monogram('B', 'https://x.io/2').tint, monogram('A', 'https://x.io/').tint < 8], [true, true])

// Store title and summary per language (G3, 0.5.1). The store cuts the summary at 132 characters
// and the name at 75; the brand stays first and the short name is never translated.
const LOCALES: Record<string, Record<string, { message: string }>> = {
  en: msgEn, es: msgEs, pt_BR: msgPtBR, de: msgDe, fr: msgFr, it: msgIt, ja: msgJa, ko: msgKo, zh_CN: msgZhCN, id: msgId, tr: msgTr,
  ru: msgRu, uk: msgUk, pl: msgPl, nl: msgNl, cs: msgCs, sv: msgSv, ro: msgRo, vi: msgVi, zh_TW: msgZhTW, th: msgTh, // 0.5.6
}
for (const [loc, m] of Object.entries(LOCALES)) {
  eq(`locale ${loc}: has every message`, ['extName', 'extShortName', 'extDescription'].map((k) => typeof m[k]?.message === 'string' && m[k].message.length > 0), [true, true, true])
  eq(`locale ${loc}: name starts with the brand and fits 75`, [m.extName.message.startsWith('Stackboard'), [...m.extName.message].length <= 75], [true, true])
  eq(`locale ${loc}: short name stays Stackboard`, m.extShortName.message, 'Stackboard')
  eq(`locale ${loc}: summary fits 132`, [...m.extDescription.message].length <= 132, true)
}
eq('locale en: the English title is the store-search test title (S2, 0.5.6)', msgEn.extName.message, 'Stackboard: New Tab Bookmarks & Visual Bookmark Manager')

// Uninstall page (0.5.5): our own domain, the version in the query, under Chrome's 1023-character cap.
eq('uninstall: url carries the version', uninstallUrl('0.5.5'), 'https://getstackboard.com/bye?v=0.5.5')
eq('uninstall: page is on getstackboard.com over https', UNINSTALL_PAGE.startsWith('https://getstackboard.com/'), true)
eq('uninstall: odd versions stay encoded and short', [uninstallUrl('1.2.3 beta&x').includes('beta%26x'), uninstallUrl('9'.repeat(40)).length < 1023], [true, true])

// To-do stacks (0.6.0): the marker bookmark, item edits, parsing what storage holds, the orphan sweep.
{
  const id = newTodoId()
  eq('todo: new id is 16 lowercase base-36 chars', /^[a-z0-9]{16}$/.test(id), true)
  eq('todo: marker url round-trips', todoIdFromUrl(todoMarkerUrl(id)), id)
  eq('todo: other urls are not markers', [todoIdFromUrl('https://getstackboard.com/todo'), todoIdFromUrl('https://getstackboard.com/todo#short'), todoIdFromUrl('https://example.com/todo#abcdefgh12'), todoIdFromUrl(undefined)], [null, null, null, null])
  eq('todo: marker id rejects odd characters', todoIdFromUrl('https://getstackboard.com/todo#abc/def-ghi'), null)
  eq('todo: storage key', todoKey('abcdefgh12'), 'todo:abcdefgh12')

  eq('todo: cleanText folds whitespace and newlines', cleanText('  buy\n milk \t now '), 'buy milk now')
  eq('todo: cleanText caps length by characters', [...cleanText('😀'.repeat(400))].length, TODO_MAX_TEXT)

  let l: TodoList = emptyList()
  l = addItem(l, 'one', 1, 'a1')
  l = addItem(l, 'two', 2, 'a2')
  l = addItem(l, '   ', 3, 'a3')
  eq('todo: blank text adds nothing', l.items.map((i) => i.id), ['a1', 'a2'])
  l = toggleItem(l, 'a1')
  eq('todo: done items sink, open ones keep their order', ordered(l.items).map((i) => i.id), ['a2', 'a1'])
  eq('todo: countOpen', countOpen(l), 1)
  eq('todo: toggling back restores the original order', ordered(toggleItem(l, 'a1').items).map((i) => i.id), ['a1', 'a2'])
  eq('todo: edit trims', editItem(l, 'a2', '  second ').items[1].text, 'second')
  eq('todo: editing to empty removes', editItem(l, 'a2', '  ').items.map((i) => i.id), ['a1'])
  const removed = l.items[0]
  const r = removeItem(l, 'a1')
  eq('todo: undo puts the item back at its index', restoreItem(r, removed, 0).items.map((i) => i.id), ['a1', 'a2'])
  eq('todo: undo twice does not duplicate', restoreItem(restoreItem(r, removed, 0), removed, 0).items.length, 2)
  eq('todo: clearDone keeps open items', clearDone(l).items.map((i) => i.id), ['a2'])

  // Drag to reorder (0.9.16): open items trade places in the array, done ones keep theirs.
  const mk = (id: string, done = false, more: Partial<TodoList['items'][number]> = {}) => ({ id, text: id, done, at: 1, ...more })
  const ids = (x: TodoList) => x.items.map((i) => i.id).join(' ')
  const five: TodoList = { v: 1, items: [mk('a'), mk('x', true), mk('b', false, { d: '2027-01-31', r: 'm', md: 31 }), mk('c'), mk('d')] }
  eq('todo move: down lands after the item it was dropped on', ids(moveItem(five, 'a', 'c')), 'b x c a d')
  eq('todo move: up lands before the item it was dropped on', ids(moveItem(five, 'd', 'b')), 'a x d b c')
  eq('todo move: to the end and back is the original order', ids(moveItem(moveItem(five, 'a', 'd'), 'a', 'b')), ids(five))
  eq('todo move: the shown order is the open items as dragged, then the done ones', ordered(moveItem(five, 'a', 'd').items).map((i) => i.id), ['b', 'c', 'd', 'a', 'x'])
  eq('todo move: an item keeps its date, repeat and month day', moveItem(five, 'b', 'd').items.find((i) => i.id === 'b'), five.items[2])
  eq('todo move: the due days saved apart are the same after a move', splitDue(moveItem(five, 'b', 'd')).due, splitDue(five).due)
  eq('todo move: nothing is added, lost or longer', [moveItem(five, 'a', 'd').items.length, listBytes('todo:k', moveItem(five, 'a', 'd'))], [5, listBytes('todo:k', five)])
  eq('todo move: the list passed in is left alone', ids(five), 'a x b c d')
  // The same list back means updateList writes nothing.
  eq('todo move: onto itself, a done item, or an item that is gone changes nothing',
    [moveItem(five, 'a', 'a'), moveItem(five, 'a', 'x'), moveItem(five, 'x', 'a'), moveItem(five, 'a', 'gone'), moveItem(five, 'gone', 'a')].every((x) => x === five), true)
  eq('todo move: un-ticking after a move puts the item back in its old place', ordered(toggleItem(moveItem(five, 'a', 'd'), 'x').items).map((i) => i.id), ['b', 'x', 'c', 'd', 'a'])
  eq('todo move: orphan mark and unknown item fields ride along', moveItem(parseList({ orphanSince: 9, items: [{ ...mk('a'), later: 1 }, mk('b')] }), 'a', 'b'), parseList({ orphanSince: 9, items: [mk('b'), { ...mk('a'), later: 1 }] }))

  let full: TodoList = emptyList()
  for (let i = 0; i < TODO_MAX_ITEMS; i++) full = addItem(full, `task ${i}`, i, `id${i}xxxxxx`)
  let threw = false
  try {
    addItem(full, 'one more', 0)
  } catch (e) {
    threw = e instanceof TodoFullError
  }
  eq('todo: a full list refuses another item', threw, true)
  eq('todo: 100 short items fit the 8 KB sync item', listBytes(todoKey('abcdefgh12345678'), full) < 8000, true)

  eq('todo: parseList survives junk', parseList(null), emptyList())
  eq('todo: parseList drops bad items and duplicates', parseList({ items: [{ id: 'x', text: 'ok', done: true, at: 5 }, { id: 'x', text: 'dup' }, { text: 'no id' }, { id: 'y', text: '   ' }, 7] }).items, [{ id: 'x', text: 'ok', done: true, at: 5 }])
  eq('todo: parseList keeps the orphan mark', parseList({ items: [], orphanSince: 9 }).orphanSince, 9)

  const now = 10 * ORPHAN_GRACE_MS
  const stored: Record<string, TodoList> = {
    live: { v: 1, items: [] },
    liveMarked: { v: 1, items: [], orphanSince: now - 1000 },
    goneSeen: { v: 1, items: [] },
    goneUnseen: { v: 1, items: [] },
    goneMarkedFresh: { v: 1, items: [], orphanSince: now - 1000 },
    goneMarkedOld: { v: 1, items: [], orphanSince: now - ORPHAN_GRACE_MS },
  }
  const plan = planSweep(stored, ['live', 'liveMarked', 'newHere'], ['goneSeen', 'goneMarkedOld', 'deletedLongAgo'], now)
  eq('todo sweep: marks only lists this device saw and lost', plan.mark, ['goneSeen'])
  eq('todo sweep: unmarks a list whose stack came back', plan.unmark, ['liveMarked'])
  eq('todo sweep: drops after the grace period, from any device', plan.drop, ['goneMarkedOld'])
  eq('todo sweep: seen = live plus still-stored seen lists', plan.seen.sort(), ['goneSeen', 'live', 'liveMarked', 'newHere'])
}

// ---------- 0.7.0: auto-archive ----------
{
  const H = 60 * 60 * 1000
  const now = Date.UTC(2026, 10, 2, 12)
  const old = now - 13 * H
  const tab = (o: Record<string, unknown>) => ({ id: 1, url: 'https://a.com/', title: 'A', lastAccessed: old, groupId: -1, ...o })
  const after = 12 * H
  eq('archive: an old plain tab is idle', isIdle(tab({}), after, now), true)
  eq('archive: exactly the limit counts', isIdle(tab({ lastAccessed: now - after }), after, now), true)
  eq('archive: a recent tab stays', isIdle(tab({ lastAccessed: now - 11 * H }), after, now), false)
  eq('archive: pinned, on screen and playing sound stay', [isIdle(tab({ pinned: true }), after, now), isIdle(tab({ active: true }), after, now), isIdle(tab({ audible: true }), after, now)], [false, false, false])
  eq('archive: a tab in a group stays', isIdle(tab({ groupId: 4 }), after, now), false)
  eq('archive: browser pages stay', isIdle(tab({ url: 'chrome://settings/' }), after, now), false)
  eq('archive: a tab Chrome can\'t date stays', [isIdle(tab({ lastAccessed: undefined }), after, now), isIdle(tab({ lastAccessed: 0 }), after, now)], [false, false])
  const plan = planArchive(
    [
      tab({ id: 1 }),
      tab({ id: 2, active: true }),
      tab({ id: 3, url: 'https://b.com/', title: '  ' }),
      tab({ id: 4 }),
      tab({ id: 5, pinned: true }),
    ],
    after,
    now,
  )
  eq('archive: a URL open twice is saved once and both close', plan, { links: [{ title: 'A', url: 'https://a.com/' }, { title: 'https://b.com/', url: 'https://b.com/' }], tabIds: [1, 3, 4] })
  eq('archive: nothing idle, nothing planned', planArchive([tab({ lastAccessed: now })], after, now), { links: [], tabIds: [] })
  eq('archive: stored choices read back', ARCHIVE_AFTER.map((c) => parseArchiveAfter({ afterMs: c.ms })), ARCHIVE_AFTER.map((c) => c.ms))
  eq('archive: junk settings mean off', [parseArchiveAfter(null), parseArchiveAfter({ afterMs: 5 }), parseArchiveAfter({ afterMs: '43200000' }), parseArchiveAfter('x')], [null, null, null, null])
  eq('archive: 12 hours is a choice', ARCHIVE_AFTER.some((c) => c.ms === 12 * H), true)
  eq('archive: one dated stack a day', archiveStackTitle(new Date(2026, 10, 2, 9)) === archiveStackTitle(new Date(2026, 10, 2, 23)) && archiveStackTitle(new Date(2026, 10, 2)).startsWith('Archived '), true)
  eq('archive: toast wording', [archivedNote(1), archivedNote(3)], ['1 idle tab', '3 idle tabs'])
  // 3 Nov fix: lastAccessed only moves when a tab comes on screen, so the time it was left counts.
  const seenOld = { since: now - 48 * H, left: {} as Record<string, number> }
  eq('archive: a tab on screen all day and just left stays', isIdle(tab({ id: 7 }), after, now, { since: now - 48 * H, left: { 7: now - 60_000 } }), false)
  eq('archive: a tab left long ago goes', isIdle(tab({ id: 7 }), after, now, { since: now - 48 * H, left: { 7: now - 13 * H } }), true)
  eq('archive: no record yet counts from when the record began', [isIdle(tab({ id: 8 }), after, now, { since: now - 2 * H, left: {} }), isIdle(tab({ id: 8 }), after, now, seenOld)], [false, true])
  eq('archive: the plan uses the left times', planArchive([tab({ id: 1 }), tab({ id: 2, url: 'https://b.com/' })], after, now, { since: now - 48 * H, left: { 1: now - 5 * H } }).tabIds, [2])
  // 0.8.0: tab switches are recorded only while auto-archive is on.
  eq('archive: tab switches are recorded only while auto-archive is on', [tracksTabs({ afterMs: 12 * H }), tracksTabs(null), tracksTabs(undefined), tracksTabs({ afterMs: 5 })], [true, false, false, false])
}

// ---------- Stackboard Pro (0.7.0) ----------
{
  const DAY = 86_400_000
  const now = Date.UTC(2026, 11, 1)
  const good = { key: 'SB-1', activationId: 'a', status: 'granted' as const, checkedAt: now, okAt: now }
  eq('pro: nothing at all is free', proState({ license: null, trialStartedAt: null, now }), { kind: 'free', trialUsed: false })
  eq('pro: a granted key is pro', proState({ license: good, trialStartedAt: null, now }), { kind: 'pro' })
  eq('pro: trial day 1 shows 14 days', proState({ license: null, trialStartedAt: now, now }), { kind: 'trial', daysLeft: 14 })
  eq('pro: trial last hours show 1 day', trialDaysLeft(now - 14 * DAY + 3_600_000, now), 1)
  eq('pro: an ended trial is free and used', proState({ license: null, trialStartedAt: now - 14 * DAY, now }), { kind: 'free', trialUsed: true })
  eq('pro: a running trial beats a key with a problem', proState({ license: { key: 'x', status: 'revoked' }, trialStartedAt: now - DAY, now }).kind, 'trial')
  eq('pro: a good key beats a trial', proState({ license: good, trialStartedAt: now, now }).kind, 'pro')
  eq('pro: revoked pauses as ended', proState({ license: { ...good, status: 'revoked' }, trialStartedAt: null, now }), { kind: 'paused', reason: 'ended' })
  eq('pro: past expires_at pauses as ended', proState({ license: { ...good, expiresAt: now - 1 }, trialStartedAt: null, now }), { kind: 'paused', reason: 'ended' })
  eq('pro: offline 13 days keeps pro', proState({ license: { ...good, okAt: now - 13 * DAY }, trialStartedAt: null, now }).kind, 'pro')
  eq('pro: offline 15 days pauses', proState({ license: { ...good, okAt: now - OFFLINE_GRACE_MS - DAY }, trialStartedAt: null, now }), { kind: 'paused', reason: 'offline' })
  eq('pro: a key never answered is checking', proState({ license: { key: 'SB-1' }, trialStartedAt: null, now }), { kind: 'paused', reason: 'checking' })
  for (const r of ['disabled', 'unknown-key', 'device-limit', 'removed'] as const) {
    eq(`pro: ${r} pauses with that reason`, proState({ license: { key: 'k', status: r }, trialStartedAt: null, now }), { kind: 'paused', reason: r })
  }
  eq(
    'pro: hasPro for pro and trial only',
    [{ kind: 'pro' }, { kind: 'trial', daysLeft: 3 }, { kind: 'free', trialUsed: false }, { kind: 'paused', reason: 'offline' }].map((s) => hasPro(s as never)),
    [true, true, false, false],
  )
  eq('pro: an early user who kept to-do lists makes them without Pro', canMakeTodo({ kind: 'free', trialUsed: true }, true), true)
  eq('pro: new users need Pro or a trial for a to-do list', [canMakeTodo({ kind: 'free', trialUsed: false }, false), canMakeTodo({ kind: 'trial', daysLeft: 2 }, false)], [false, true])
  // 0.8.0 (3 Nov): to-do lists join Pro for early users too, unless they already had a list.
  eq('pro: the early to-do decision reads { keep }', [readEarlyTodo({ keep: true, at: 1 }), readEarlyTodo({ keep: false }), readEarlyTodo(undefined), readEarlyTodo({ keep: 'yes' }), readEarlyTodo(null)], [true, false, null, null, null])
  eq('pro: an early user with a list on the board keeps to-do lists free', decideEarlyTodo({ stored: undefined, hasLists: true, syncKeys: [] }), { keep: true, write: true })
  eq('pro: items in sync count as a list (the marker may not have synced yet)', decideEarlyTodo({ stored: undefined, hasLists: false, syncKeys: ['proEarly', 'todo:abcdefghijklmnop'] }), { keep: true, write: true })
  eq('pro: no list anywhere means to-do lists need Pro (due keys alone are no list)', decideEarlyTodo({ stored: undefined, hasLists: false, syncKeys: ['proEarly', 'todoDue:abc', 'todoish'] }), { keep: false, write: true })
  eq('pro: a stored decision stands, lists or not', [decideEarlyTodo({ stored: { keep: false, at: 1 }, hasLists: true, syncKeys: ['todo:x'] }), decideEarlyTodo({ stored: { keep: true, at: 1 }, hasLists: false, syncKeys: [] })], [{ keep: false, write: false }, { keep: true, write: false }])
  eq('pro: only early users keep to-do lists free', [keepsTodoFree({ early: true, earlyTodo: true }), keepsTodoFree({ early: true, earlyTodo: false }), keepsTodoFree({ early: true, earlyTodo: null }), keepsTodoFree({ early: false, earlyTodo: true })], [true, false, false, false])

  eq('pro: needsCheck when never checked', needsCheck({ key: 'k' }, now), true)
  eq('pro: no check within three days', needsCheck({ ...good, checkedAt: now - RECHECK_MS + 1 }, now), false)
  eq('pro: check again after three days', needsCheck({ ...good, checkedAt: now - RECHECK_MS }, now), true)
  eq('pro: no key, no check', needsCheck(null, now), false)
  // 0.9.16: a renewal that failed and then went through: the key is good again at Polar
  eq('pro: a key that is not good is checked again after a day', [needsCheck({ ...good, status: 'revoked', checkedAt: now - DAY + 1 }, now), needsCheck({ ...good, status: 'revoked', checkedAt: now - DAY }, now)], [false, true])
  // 0.9.16: the thanks page's key takes over, as it always did, unless it is known to be another
  // purchase that adds nothing here: a gift from someone with Pro for life, or somebody else's plan.
  const mine = { ...good, key: 'SB-MINE', status: 'granted' as const }
  const start = (d: number) => ({ startedAt: now - d * DAY })
  const yearly = { at: now, amount: 299, interval: 'year', ...start(40) }
  const life = { at: now, amount: 1900, lifetime: true, ...start(0) }
  const keeps = (x: Partial<Parameters<typeof keepsHeldKey>[0]>) => keepsHeldKey({ held: mine, synced: 'SB-MINE', plan: yearly, key: 'SB-NEW', sub: null, now, ...x })
  eq("pro hand-off: with Pro for life here, any other key stays out", [keeps({ plan: life, sub: yearly }), keeps({ plan: life, sub: { ...life, ...start(1) } }), keeps({ plan: life })], [true, true, true])
  eq("pro hand-off: with a yearly plan here, somebody else's yearly plan stays out", keeps({ sub: { ...yearly, ...start(3) } }), true)
  eq('pro hand-off: a yearly plan whose period is over makes way for a new one', [keeps({ plan: { ...yearly, periodEnd: now - 1 }, sub: { ...yearly, ...start(0) } }), keeps({ plan: { ...yearly, periodEnd: now + DAY }, sub: { ...yearly, ...start(0) } })], [false, true])
  // The page names the running yearly plan first, so that is what comes along with the new key for life.
  eq('pro hand-off: Pro for life takes over while the yearly plan still runs, however the page names it', [keeps({ sub: yearly }), keeps({ sub: life }), keeps({ sub: null }), keeps({ plan: null, sub: yearly }), keeps({ plan: null, sub: life })], [false, false, false, false, false])
  eq('pro hand-off: the same key and a key that ended make way', [keeps({ plan: life, key: 'SB-MINE' }), keeps({ plan: life, held: { ...mine, status: 'revoked' } }), keeps({ plan: life, held: undefined, synced: null })], [false, false, false])
  // The key was removed, or changed, on another computer while no board was open here.
  eq('pro hand-off: what counts is the key in sync, or one that never fitted there', [
    keeps({ plan: life, synced: null }),
    keeps({ plan: life, synced: null, held: { ...mine, localOnly: true } }),
    keeps({ plan: life, synced: 'SB-ELSEWHERE' }),
    keeps({ plan: life, synced: 'SB-ELSEWHERE', held: { ...mine, status: 'revoked' } }),
    keeps({ plan: life, synced: 'SB-NEW' }),
  ], [false, true, true, true, false])

  eq('pro: versions compare numerically', [compareVersions('0.6.1', '0.7.0'), compareVersions('0.10.0', '0.9.9'), compareVersions('0.7', '0.7.0'), compareVersions('1.0.0', '0.7.0')], [-1, 1, 0, 1])
  eq('pro: an update from 0.6.1 is early', isEarlyUser({ updatedFrom: '0.6.1' }), true)
  eq('pro: an update from 0.7.0 is not early', isEarlyUser({ updatedFrom: '0.7.0', installedAt: PRO_CUTOFF + DAY }), false)
  eq('pro: a board older than Pro is early', isEarlyUser({ installedAt: PRO_CUTOFF - DAY }), true)
  eq('pro: a new board is not early', isEarlyUser({ installedAt: PRO_CUTOFF + DAY }), false)

  eq('pro: early users always get the early link', [checkoutUrl(true, now), checkoutUrl(true, FOUNDING_ENDS + DAY)], [CHECKOUT.early, CHECKOUT.early])
  eq('pro: founding link until 31 Dec, regular after', [checkoutUrl(false, FOUNDING_ENDS), checkoutUrl(false, FOUNDING_ENDS + 1)], [CHECKOUT.founding, CHECKOUT.regular])
  eq('pro: the regular link is the $9.99 product (21 Nov)', CHECKOUT.regular, 'https://buy.polar.sh/polar_cl_wtVBUAu3fcgiZiAUNiTgiu8V1iLk4fg9JYUqQ37ToDl')
  {
    // 0.9.1: buy buttons label the link with the button, the plan and the version, nothing else.
    const u = new URL(checkoutUrl(false, now, { surface: 'trial-end', plan: 'trial', version: '0.9.1' }))
    eq('pro: a labelled checkout link keeps its checkout and carries four labels', [u.origin + u.pathname, [...u.searchParams.keys()].sort().join(',')], [CHECKOUT.founding, 'utm_campaign,utm_content,utm_medium,utm_source'])
    eq('pro: the labels say button, plan and version', [u.searchParams.get('utm_source'), u.searchParams.get('utm_medium'), u.searchParams.get('utm_content'), u.searchParams.get('utm_campaign')], ['extension', 'trial-end', 'trial', 'v0.9.1'])
    const dev = new URL(checkoutUrl(true, now, { surface: 'settings', plan: 'free', version: 'not a version', dev: true }))
    eq('pro: an unpacked build is labelled dev, and a bad version is left out', [dev.origin + dev.pathname, dev.searchParams.get('utm_source'), dev.searchParams.has('utm_campaign')], [CHECKOUT.early, 'extension-dev', false])
    eq('pro: the plan label follows the Pro state', [checkoutPlan({ kind: 'free', trialUsed: false }), checkoutPlan({ kind: 'free', trialUsed: true }), checkoutPlan({ kind: 'trial', daysLeft: 3 }), checkoutPlan({ kind: 'paused', reason: 'ended' })], ['free', 'trial-ended', 'trial', 'paused'])
    // 0.9.2: a trial that started by itself on install says so; a paused key and a never-tried board read as before.
    eq('pro: an auto trial reads auto-trial, and auto-trial-ended once over', [checkoutPlan({ kind: 'trial', daysLeft: 9 }, true), checkoutPlan({ kind: 'free', trialUsed: true }, true), checkoutPlan({ kind: 'paused', reason: 'ended' }, true), checkoutPlan({ kind: 'free', trialUsed: false }, true)], ['auto-trial', 'auto-trial-ended', 'paused', 'free'])
  }
  eq('pro: price labels', [priceLabel(true, FOUNDING_ENDS + DAY), priceLabel(false, now), priceLabel(false, FOUNDING_ENDS + 1)], ['$2.99 a year', '$2.99 a year', '$9.99 a year'])

  eq('pro: cleanKey trims spaces, quotes and line breaks', cleanKey(' "SB-1A2B3C4D-AAAA-BBBB"\n'), 'SB-1A2B3C4D-AAAA-BBBB')
  eq('pro: cleanKey refuses junk', [cleanKey(''), cleanKey('short'), cleanKey('SB-<script>')], [null, null, null])
  eq('pro: maskKey keeps the prefix and last four', maskKey('SB-1A2B3C4D-AAAA-BBBB-9F2C'), 'SB-...-9F2C')

  eq('pro: activation id read', readActivation(200, { id: 'act-1' }), { activationId: 'act-1' })
  eq('pro: five computers already', readActivation(403, { error: 'NotPermitted' }), { error: 'device-limit' })
  eq('pro: unknown key on activate', [readActivation(404, {}), readActivation(422, {})], [{ error: 'unknown-key' }, { error: 'unknown-key' }])
  eq('pro: offline on activate', readActivation(0, null), { error: 'network' })
  const prev = { key: 'SB-1', activationId: 'a', status: 'granted' as const, checkedAt: now - 5 * DAY, okAt: now - 5 * DAY }
  const ok = readValidation(200, { benefit_id: PRO_BENEFIT_ID, status: 'granted', expires_at: null }, prev, now)
  eq('pro: a granted answer refreshes both stamps', [ok.status, ok.checkedAt, ok.okAt, ok.expiresAt], ['granted', now, now, null])
  const gone = readValidation(200, { benefit_id: PRO_BENEFIT_ID, status: 'revoked', expires_at: '2026-11-30T00:00:00Z' }, prev, now)
  eq('pro: revoked keeps the last good stamp', [gone.status, gone.okAt, gone.expiresAt], ['revoked', prev.okAt, Date.parse('2026-11-30T00:00:00Z')])
  eq('pro: a key for another product is unknown', readValidation(200, { benefit_id: 'other', status: 'granted' }, prev, now).status, 'unknown-key')
  eq('pro: 404 means unknown key', readValidation(404, { error: 'ResourceNotFound' }, prev, now).status, 'unknown-key')
  eq('pro: offline leaves the license alone', readValidation(0, null, prev, now), prev)
  eq('pro: a server error leaves the license alone', readValidation(503, null, prev, now), prev)
  // 3 Nov fix: Polar's own words (license_key service.py) tell an ended key from an unknown one.
  eq('pro: activation limit reached', readActivation(403, { error: 'NotPermitted', detail: 'License key activation limit already reached' }), { error: 'device-limit' })
  eq('pro: activating a refunded or lapsed key says it ended', [readActivation(403, { detail: 'License key is no longer active. ' }), readActivation(403, { detail: 'License key has expired.' })], [{ error: 'ended' }, { error: 'ended' }])
  eq('pro: a key without activations is no usable key', readActivation(403, { detail: 'This license key does not support activations. ' }), { error: 'unknown-key' })
  eq('pro: an unknown key still reads as unknown', readActivation(404, { error: 'ResourceNotFound', detail: 'Not found' }), { error: 'unknown-key' })
  eq('pro: validating a refunded key pauses Pro as ended', [readValidation(404, { detail: 'License key is no longer active.' }, prev, now).status, readValidation(404, { detail: 'License key has expired.' }, prev, now).status], ['revoked', 'revoked'])
  eq('pro: validating an unknown key', readValidation(404, { error: 'ResourceNotFound', detail: 'Not found' }, prev, now).status, 'unknown-key')
  eq('pro: an ended key shows Renew', proState({ license: { ...prev, status: 'revoked' }, trialStartedAt: null, now }), { kind: 'paused', reason: 'ended' })
  eq('snapshots: a shrunken board keeps 30 days', keysToPrune(Array.from({ length: 32 }, (_, i) => `2026-10-${String(i % 31 + 1).padStart(2, '0')}`).slice(0, 31), SNAPSHOT_KEEP_SHRUNK).length, 1)
}

// ---------- 0.7.0: daily snapshots ----------
{
  eq('snapshots: dayKey is the local calendar day', dayKey(new Date(2026, 10, 2, 23, 59)), '2026-11-02')
  eq('snapshots: dayKey pads month and day', dayKey(new Date(2027, 0, 5, 0, 0)), '2027-01-05')
  const keys = Array.from({ length: 16 }, (_, i) => dayKey(new Date(2026, 10, 1 + i)))
  eq('snapshots: the newest 14 stay', keysToPrune(keys), ['2026-11-01', '2026-11-02'])
  eq('snapshots: nothing to prune at 14', keysToPrune(keys.slice(0, 14)), [])
  eq('snapshots: keys that are not days always go', keysToPrune(['2026-11-02', 'oops']), ['oops'])
  eq('snapshots: pruning ignores the order keys arrive in', keysToPrune(['2026-11-03', '2026-11-01', '2026-11-02'], 2), ['2026-11-01'])
  eq('snapshots: a restored copy carries the day', restoredName('Work', '2026-11-02'), 'Work (2 Nov)')
  eq('snapshots: a copy restored again swaps the date', restoredName('Work (2 Nov)', '2026-11-03'), 'Work (3 Nov)')
  eq('snapshots: day labels', [shortDay('2026-11-02'), dayLabel('2026-11-02'), dayLabel('2027-01-01')], ['2 Nov', 'Mon, 2 Nov', 'Fri, 1 Jan'])

  const backup: BookmarkBackup = {
    version: 1,
    exportedAt: '2026-11-02T00:00:00.000Z',
    spaces: [
      {
        emoji: '⚡',
        name: 'Work',
        stacks: [
          { name: 'Docs', bookmarks: [{ title: 'A', url: 'https://a.example' }, { title: 'B', url: 'https://b.example' }] },
          { name: 'Today', bookmarks: [], todo: [{ text: 'Ship it', done: false }, { text: 'Sleep', done: true }] },
        ],
      },
      { emoji: '📚', name: 'Reading', stacks: [{ name: 'Later', bookmarks: [{ title: 'C', url: 'https://c.example' }] }] },
    ],
  }
  const counts = countBackup(backup)
  eq('snapshots: counts', counts, { spaces: 2, stacks: 3, links: 3, lists: 1, items: 2 })
  eq('snapshots: summary line', summaryLine({ day: '2026-11-02', counts }), 'Mon, 2 Nov: 2 spaces, 3 links, 1 to-do list')
  eq('snapshots: a space line has no space count', countsText(countSpace(backup.spaces[1])), '1 link')
  const emptyStacks: BookmarkBackup = { ...backup, spaces: [{ emoji: '⚡', name: 'Empty', stacks: [{ name: 'S', bookmarks: [] }] }] }
  eq(
    'snapshots: empty boards are never saved',
    [isEmptyBoard(counts), isEmptyBoard(countBackup({ ...backup, spaces: [] })), isEmptyBoard(countBackup(emptyStacks))],
    [false, true, true],
  )
  eq('snapshots: to-do items alone are worth a snapshot', isEmptyBoard({ spaces: 1, stacks: 1, links: 0, lists: 1, items: 1 }), false)
  eq('snapshots: a stored record reads back with fresh counts', parseSnapshot({ day: '2026-11-02', at: 5, counts: { spaces: 99 }, backup })?.counts, counts)
  eq(
    'snapshots: broken records are dropped',
    [parseSnapshot(null), parseSnapshot({ day: 'today', backup }), parseSnapshot({ day: '2026-11-02', backup: { version: 2, spaces: [] } })],
    [null, null, null],
  )
  eq(
    'snapshots: newest first',
    sortSnapshots([{ day: '2026-11-01' }, { day: '2026-11-03' }, { day: '2026-11-02' }] as Snapshot[]).map((s) => s.day),
    ['2026-11-03', '2026-11-02', '2026-11-01'],
  )
}

// ---------- 0.7.0: Pro looks ----------
import {
  ACCENT_PRESETS,
  ACCENT_VAR_NAMES,
  DEFAULT_LOOKS,
  FONTS,
  WALLPAPERS,
  accentHoverFor,
  accentVars,
  effectiveLooks,
  lookMirror,
  mergeLooks,
  normalizeHex,
  onAccentFor,
  parseLooks,
} from '../src/lib/looks'
import { looksFromMirror } from '../src/lib/appearance'
import indexCss from '../src/styles/index.css'
{
  eq('looks: nothing stored gives the defaults', parseLooks(undefined), DEFAULT_LOOKS)
  eq('looks: junk falls back field by field', parseLooks({ accent: 'red', font: 'comic', tile: 'huge', wallpaper: 'video' }), DEFAULT_LOOKS)
  const mine = { accent: '#2563eb', font: 'mono', tile: 'large', wallpaper: 'waves' }
  eq('looks: a full set survives a round trip', parseLooks(JSON.parse(JSON.stringify(mine))), mine)
  eq('looks: colours are read as #rrggbb', [normalizeHex('#ABC'), normalizeHex(' #2563EB '), normalizeHex('2563eb'), normalizeHex('#12345'), normalizeHex(42)], ['#aabbcc', '#2563eb', null, null, null])
  eq('looks: merging keeps the rest', mergeLooks(parseLooks(mine), { tile: 'small' }), { ...mine, tile: 'small' })
  eq('looks: merging validates too', mergeLooks(parseLooks(mine), { font: 'papyrus' as never }).font, 'default')
  eq('looks: Pro off shows the stock board, Pro on shows the picks', [effectiveLooks(parseLooks(mine), false), effectiveLooks(parseLooks(mine), true)], [DEFAULT_LOOKS, mine])

  // Button text on a custom accent: white while it clears AA, black otherwise, never below 4.5:1.
  eq('accent: text on white and black', [onAccentFor('#ffffff'), onAccentFor('#000000')], ['#000000', '#ffffff'])
  eq('accent: bright yellow gets black text, blue gets white', [onAccentFor('#ffd60a'), onAccentFor('#2563eb')], ['#000000', '#ffffff'])
  eq('accent: every preset carries white text at AA', ACCENT_PRESETS.filter((p) => onAccentFor(p.hex) !== '#ffffff' || contrastRatio('#ffffff', p.hex) < 4.5).map((p) => p.name), [])
  const sample = ['#ffd60a', '#00ff00', '#00ffff', '#ff00ff', '#ff0000', '#0000ff', '#808080', '#ffffff', '#000000', '#e4732f', ...ACCENT_PRESETS.map((p) => p.hex)]
  eq('accent: button text clears AA on any colour', sample.filter((c) => contrastRatio(onAccentFor(c), c) < 4.5), [])
  eq('accent: hover only adds contrast', sample.filter((c) => contrastRatio(onAccentFor(c), accentHoverFor(c)) < contrastRatio(onAccentFor(c), c)), [])
  // Text and marks in the accent colour, against the surfaces of the palettes that ship.
  const surfaces = (scheme: string) =>
    blocks.filter((b) => b.scheme === scheme).flatMap((b) => ['canvas', 'panel', 'card', 'raised'].map((k) => b.tokens.get(k) ?? '#ff00ff'))
  const misses: string[] = []
  for (const c of sample) {
    const v = accentVars(c)
    for (const s of surfaces('light')) {
      if (contrastRatio(v['--sb-custom-text-light'], s) < 4.5) misses.push(`${c} text on ${s}`)
      if (contrastRatio(v['--sb-custom-mark-light'], s) < 3) misses.push(`${c} mark on ${s}`)
    }
    for (const s of surfaces('dark')) {
      if (contrastRatio(v['--sb-custom-text-dark'], s) < 4.5) misses.push(`${c} text on ${s}`)
      if (contrastRatio(v['--sb-custom-mark-dark'], s) < 3) misses.push(`${c} mark on ${s}`)
    }
    for (const b of blocks) {
      const inv = b.tokens.get('inverse') ?? '#ff00ff'
      if (contrastRatio(v['--sb-custom-text-dark'], inv) < 4.5) misses.push(`${c} toast text on ${inv}`)
    }
  }
  eq('accent: text clears AA and marks clear 3:1 on every palette surface', misses, [])
  eq('accent: the variable list matches what is set', Object.keys(accentVars('#2563eb')), [...ACCENT_VAR_NAMES])

  // The boot copy: the first frame shows the look Pro allows, the saved picks wait underneath.
  const a0 = parseAppearance({ palette: 'nord', bg: { kind: 'gradient', gradient: 2 } })
  const on = bootMirror(a0, parseLooks(mine), true)
  const off = bootMirror(a0, parseLooks(mine), false)
  eq(
    'mirror: Pro on carries the look for the first frame',
    [on.look.accent, on.look.font, on.look.tile, on.look.wallpaper, on.look.fontStack === FONTS.find((f) => f.id === 'mono')?.stack],
    ['#2563eb', 'mono', 'large', 'waves', true],
  )
  eq('mirror: Pro off carries the stock look', off.look, lookMirror(DEFAULT_LOOKS, true))
  eq('mirror: the free background stays put under a wallpaper', [on.bg, on.gradient, on.settings], ['gradient', 2, a0])
  eq('mirror: saved looks and the Pro answer come back', [looksFromMirror(JSON.stringify(off)), looksFromMirror(JSON.stringify(on)).pro], [{ looks: mine, pro: false }, true])
  eq('mirror: no copy or a broken one gives the default looks', [looksFromMirror(null), looksFromMirror('{oops')], [{ looks: DEFAULT_LOOKS, pro: false }, { looks: DEFAULT_LOOKS, pro: false }])
  eq('mirror: the accent variables ride along', Object.keys(on.look.vars), [...ACCENT_VAR_NAMES])

  eq(
    'fonts: unique ids, every stack ends on a generic family',
    [new Set(FONTS.map((f) => f.id)).size === FONTS.length, FONTS.filter((f) => f.stack && !/(sans-serif|serif|monospace)$/.test(f.stack)).map((f) => f.id)],
    [true, []],
  )
  eq(
    'wallpapers: each has a board rule and a Settings preview in index.css',
    WALLPAPERS.filter((w) => !indexCss.includes(`[data-wallpaper="${w.id}"] body`) || !indexCss.includes(`[data-wallpaper-preview="${w.id}"]`)).map((w) => w.id),
    [],
  )
}

// ---------- 0.7.1: due dates and repeats ----------
{
  eq('due: localDay is the local calendar day', [localDay(new Date(2026, 10, 2, 0, 1)), localDay(new Date(2026, 10, 2, 23, 59))], ['2026-11-02', '2026-11-02'])
  eq('due: parseDay takes real dates only', [!!parseDay('2026-11-02'), parseDay('2026-02-30'), parseDay('2026-2-3'), parseDay('2026-13-01'), parseDay(20261102), parseDay('')], [true, null, null, null, null, null])
  eq('due: addDays crosses months and years', [addDays('2026-12-31', 1), addDays('2026-03-01', -1), addDays('2028-02-28', 1)], ['2027-01-01', '2026-02-28', '2028-02-29'])

  // 2 Nov 2026 is a Monday; 6 Nov a Friday.
  eq('due: daily and weekly steps', [stepDue('2026-11-02', 'd'), stepDue('2026-11-02', 'w')], ['2026-11-03', '2026-11-09'])
  eq('due: weekdays skip the weekend', [stepDue('2026-11-02', 'wd'), stepDue('2026-11-06', 'wd'), stepDue('2026-11-07', 'wd'), stepDue('2026-11-08', 'wd')], ['2026-11-03', '2026-11-09', '2026-11-09', '2026-11-09'])
  eq('due: monthly keeps the day and clamps short months', [stepDue('2026-01-30', 'm'), stepDue('2026-01-31', 'm'), stepDue('2028-01-31', 'm'), stepDue('2026-12-15', 'm')], ['2026-02-28', '2026-02-28', '2028-02-29', '2027-01-15'])
  eq('due: without an anchor day (items saved before 0.8.0) a month-end date stays on month ends', [stepDue('2026-02-28', 'm'), stepDue('2026-11-30', 'm'), stepDue('2026-04-30', 'm')], ['2026-03-31', '2026-12-31', '2026-05-31'])
  // Review finding 4: the anchor day keeps a monthly repeat on its own day after a short month.
  const chain = (day: string, md: number, n: number) => { const out: string[] = []; for (let i = 0; i < n; i++) out.push((day = stepDue(day, 'm', md))); return out }
  eq('due: the 28th stays the 28th after February', chain('2027-01-28', 28, 4), ['2027-02-28', '2027-03-28', '2027-04-28', '2027-05-28'])
  eq('due: the 31st clamps and comes back', chain('2027-01-31', 31, 4), ['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31'])
  eq('due: the 30th clamps in February only', chain('2027-01-30', 30, 3), ['2027-02-28', '2027-03-30', '2027-04-30'])
  eq('due: the 29th in a leap year', chain('2028-01-29', 29, 3), ['2028-02-29', '2028-03-29', '2028-04-29'])
  eq('due: an overdue monthly item keeps its anchor', nextDue('2027-01-28', 'm', '2027-03-01', 28), '2027-03-28')

  eq('due: an overdue daily item moves to tomorrow', nextDue('2026-11-02', 'd', '2026-11-04'), '2026-11-05')
  eq('due: an overdue weekly item keeps its weekday', nextDue('2026-11-02', 'w', '2026-11-11'), '2026-11-16')
  eq('due: an overdue weekday item skips the weekend', nextDue('2026-11-06', 'wd', '2026-11-09'), '2026-11-10')
  eq('due: ticking early moves one step past the due date', [nextDue('2026-11-05', 'd', '2026-11-02'), nextDue('2026-11-30', 'm', '2026-11-02')], ['2026-11-06', '2026-12-31'])

  eq('due: quick picks', [quickDay('today', '2026-11-02'), quickDay('tomorrow', '2026-11-02'), quickDay('next-week', '2026-11-02'), quickDay('next-week', '2026-11-07'), quickDay('next-week', '2026-11-08')], ['2026-11-02', '2026-11-03', '2026-11-09', '2026-11-09', '2026-11-09'])
  eq('due: labels', [dueLabel('2026-11-02', '2026-11-02'), dueLabel('2026-11-03', '2026-11-02'), dueLabel('2026-11-01', '2026-11-02'), dueLabel('2026-11-04', '2026-11-02', 'en-GB'), dueLabel('2027-01-05', '2026-11-02', 'en-GB')], ['Today', 'Tomorrow', 'Yesterday', 'Wed 4 Nov', 'Tue 5 Jan 2027'])
  eq('due: labels mid-sentence', [spokenDue('2026-11-03', '2026-11-02'), spokenDue('2026-11-04', '2026-11-02', 'en-GB')], ['tomorrow', 'Wed 4 Nov'])
  eq('due: overdue and due', [isOverdue('2026-11-01', '2026-11-02'), isOverdue('2026-11-02', '2026-11-02'), isDue('2026-11-02', '2026-11-02'), isDue('2026-11-03', '2026-11-02'), isDue(undefined, '2026-11-02')], [true, false, true, false, false])

  let l: TodoList = { v: 1, items: [{ id: 'a', text: 'Water plants', done: false, at: 1 }, { id: 'b', text: 'Pay rent', done: false, at: 2 }] }
  l = setDue(l, 'a', '2026-11-02')
  eq('due: setDue dates an item and leaves others alone', l.items.map((i) => i.d ?? null), ['2026-11-02', null])
  eq('due: setDue refuses a bad date', setDue(l, 'b', '2026-02-30'), l)
  l = setRepeat(l, 'b', 'm', '2026-11-02')
  eq('due: a repeat on an undated item starts today', [l.items[1].d, l.items[1].r], ['2026-11-02', 'm'])
  eq('due: clearing the date clears the repeat', setDue(l, 'b', null).items[1], { id: 'b', text: 'Pay rent', done: false, at: 2 })
  eq('due: turning the repeat off keeps the date', setRepeat(l, 'b', null, '2026-11-02').items[1], { id: 'b', text: 'Pay rent', done: false, at: 2, d: '2026-11-02' })

  eq('due: a monthly repeat remembers its day of the month', l.items[1].md, 2)
  const rent: TodoList = setRepeat(setDue({ v: 1, items: [{ id: 'r', text: 'Rent', done: false, at: 1 }] }, 'r', '2027-01-28'), 'r', 'm', '2027-01-20')
  eq('due: monthly on a dated item anchors on its date', [rent.items[0].d, rent.items[0].md], ['2027-01-28', 28])
  eq('due: a new date moves the anchor', setDue(rent, 'r', '2027-02-05').items[0].md, 5)
  eq('due: switching away from monthly drops the anchor', setRepeat(rent, 'r', 'w', '2027-01-20').items[0].md, undefined)
  let paid = rent
  const seen: string[] = []
  for (let i = 0; i < 3; i++) { paid = checkItem(paid, 'r', '2027-01-20', true).list; seen.push(paid.items[0].d!) }
  eq('due: ticking rent three times keeps the 28th', seen, ['2027-02-28', '2027-03-28', '2027-04-28'])
  const rolled = checkItem(l, 'b', '2026-11-02', true)
  eq('due: ticking a repeating item moves it on and keeps it open', [rolled.list.items[1].done, rolled.list.items[1].d, rolled.rolledTo], [false, '2026-12-02', '2026-12-02'])
  eq('due: undo puts a rolled date back', unrollItem(rolled.list, 'b', '2026-11-02', '2026-12-02').items[1].d, '2026-11-02')
  eq('due: undo leaves a date someone changed since', unrollItem(setDue(rolled.list, 'b', '2026-12-09'), 'b', '2026-11-02', '2026-12-02').items[1].d, '2026-12-09')
  eq('due: without Pro a repeating item ticks off like any other', [checkItem(l, 'b', '2026-11-02', false).list.items[1].done, checkItem(l, 'b', '2026-11-02', false).rolledTo], [true, null])
  eq('due: a plain dated item ticks off', checkItem(l, 'a', '2026-11-02', true).list.items[0].done, true)
  eq('due: a done repeating item unticks normally', checkItem({ v: 1, items: [{ ...l.items[1], done: true }] }, 'b', '2026-11-02', true).list.items[0].done, false)

  const lists = [
    { listId: 'L1', list: { v: 1 as const, items: [
      { id: '1', text: 'later', done: false, at: 1, d: '2026-11-03' },
      { id: '2', text: 'today', done: false, at: 2, d: '2026-11-02' },
      { id: '3', text: 'done', done: true, at: 3, d: '2026-11-01' },
      { id: '4', text: 'undated', done: false, at: 4 },
    ] } },
    { listId: 'L2', list: { v: 1 as const, items: [{ id: '5', text: 'overdue', done: false, at: 5, d: '2026-10-30' }] } },
    { listId: 'L3', list: null },
  ]
  eq('due: Today lists open items due today or earlier, earliest first', dueToday(lists, '2026-11-02').map((e) => `${e.listId}:${e.item.text}`), ['L2:overdue', 'L1:today'])
  eq('due: the sidebar count', countDue(lists.map((x) => x.list), '2026-11-02'), 2)

  eq(
    'due: parseList keeps a valid date and repeat, drops the rest',
    parseList({ items: [
      { id: 'a', text: 'ok', d: '2026-11-02', r: 'wd' },
      { id: 'b', text: 'bad day', d: '2026-13-01', r: 'd' },
      { id: 'c', text: 'repeat alone', r: 'w' },
      { id: 'e', text: 'bad rule', d: '2026-11-02', r: 'yearly' },
    ] }).items.map((i) => [i.id, i.d ?? null, i.r ?? null]),
    [['a', '2026-11-02', 'wd'], ['b', null, null], ['c', null, null], ['e', '2026-11-02', null]],
  )
  eq(
    'due: parseList keeps an anchor day on monthly items only',
    parseList({ items: [
      { id: 'm', text: 'monthly', d: '2027-02-28', r: 'm', md: 31 },
      { id: 'w', text: 'weekly', d: '2027-02-28', r: 'w', md: 31 },
      { id: 'x', text: 'bad anchor', d: '2027-02-28', r: 'm', md: 40 },
    ] }).items.map((i) => i.md ?? null),
    [31, null, null],
  )
  eq('due: backups carry the anchor day', [dueForBackup({ d: '2027-02-28', r: 'm', md: 31 }), dueFromBackup({ due: '2027-02-28', repeat: 'monthly', monthDay: 31 })], [{ due: '2027-02-28', repeat: 'monthly', monthDay: 31 }, { d: '2027-02-28', r: 'm', md: 31 }])
  eq('due: backups spell the rule out and read it back', [dueForBackup({ d: '2026-11-04', r: 'wd' }), dueFromBackup({ due: '2026-11-04', repeat: 'weekdays' })], [{ due: '2026-11-04', repeat: 'weekdays' }, { d: '2026-11-04', r: 'wd' }])
  eq('due: an undated item adds nothing to a backup', dueForBackup({}), {})
  eq('due: broken backup dates are dropped', [dueFromBackup({ due: 'soon' }), dueFromBackup(null), dueFromBackup({ due: '2026-11-04', repeat: 'yearly' })], [{}, {}, { d: '2026-11-04' }])

  // Chrome's 8 KB sync item: half a list of dated, repeating items with real ids and times fits.
  let dated: TodoList = emptyList()
  for (let i = 0; i < 50; i++) dated = addItem(dated, `task number ${i}`, 1793624022197 + i, newTodoId())
  for (const it of dated.items) dated = setRepeat(setDue(dated, it.id, '2026-11-02'), it.id, 'wd', '2026-11-02')
  eq('due: 50 dated, repeating items fit the 8 KB sync item', listBytes(todoKey(newTodoId()), dated) < 8000, true)

  // 0.8.0 review: due data lives under its own key, so a computer still on 0.7.0 (which rewrites
  // todo:<id> with only id/text/done/at) can't erase it.
  {
    const list: TodoList = {
      v: 1,
      items: [
        { id: 'rent', text: 'Pay rent', done: false, at: 1, d: '2026-11-28', r: 'm', md: 28 },
        { id: 'call', text: 'Call the bank', done: false, at: 2 },
      ],
    }
    const { items, due } = splitDue(list)
    eq('due split: the items key carries no due fields', items.items.map((it) => ['d', 'r', 'md'].some((k) => k in it)), [false, false])
    eq('due split: the due key holds them by item id', due, { rent: { d: '2026-11-28', r: 'm', md: 28 } })
    // 0.7.0 saves the list after ticking "Call the bank": it keeps only id/text/done/at.
    const by070 = { v: 1, items: items.items.map(({ id, text, done, at }) => ({ id, text, done: id === 'call' ? true : done, at })) }
    const merged = mergeDue(parseList(by070), due)
    eq('due: a 0.7.0 rewrite of the items leaves due dates whole', merged.items, [
      { id: 'rent', text: 'Pay rent', done: false, at: 1, d: '2026-11-28', r: 'm', md: 28 },
      { id: 'call', text: 'Call the bank', done: true, at: 2 },
    ])
    // 0.7.0 deletes "Pay rent": its due entry is ignored, then dropped at the next save.
    const deleted = mergeDue(parseList({ v: 1, items: [{ id: 'call', text: 'Call the bank', done: true, at: 2 }] }), due)
    eq('due: an entry whose item is gone is ignored', deleted.items.map((it) => it.d ?? null), [null])
    eq('due: and dropped at the next save', splitDue(deleted).due, {})
    eq('due: a due day saved on the item (test builds) is still read', mergeDue(parseList({ items: [{ id: 'x', text: 'Old', d: '2026-12-01', r: 'w' }] }), undefined).items[0].d, '2026-12-01')
    eq('due: the due key wins over an old field on the item', mergeDue(parseList({ items: [{ id: 'x', text: 'Old', d: '2026-12-01' }] }), { x: { d: '2026-12-24' } }).items[0].d, '2026-12-24')
    eq('due: junk in the due key is dropped', parseDue({ a: { d: 'soon' }, b: { d: '2026-11-04', r: 'yearly' }, c: 7 }), { b: { d: '2026-11-04' } })
    eq('due: parseDue survives junk', [parseDue(null), parseDue([]), parseDue('x')], [{}, {}, {}])
    eq('todo: parseList keeps item fields from later versions', parseList({ items: [{ id: 'x', text: 'T', done: false, at: 1, prio: 2 }] }).items[0], { prio: 2, id: 'x', text: 'T', done: false, at: 1 } as never)
    const full = splitDue(dated)
    eq('due: 50 dated, repeating items fit both 8 KB keys', [listBytes(todoKey('x'), full.items) < 8000, dueBytes(todoDueKey('x'), full.due) < 8000], [true, true])
  }
}

// ---------- 0.7.1: clean-up ----------
{
  const DAY = 86_400_000
  const now = Date.UTC(2026, 10, 3)
  eq('clean-up: host lowercased, trailing slash dropped', normalizeUrl('https://Example.COM/Docs/'), 'https://example.com/Docs')
  eq('clean-up: a bare domain matches its slash form', normalizeUrl('https://a.com/') === normalizeUrl('https://a.com'), true)
  eq('clean-up: tracking parameters dropped, the rest kept in order', normalizeUrl('https://a.com/p?id=7&utm_source=x&utm_medium=y&fbclid=z&q=2#top'), 'https://a.com/p?id=7&q=2#top')
  eq('clean-up: the path decides', normalizeUrl('https://a.com/x') === normalizeUrl('https://a.com/y'), false)
  eq('clean-up: the scheme decides', normalizeUrl('http://a.com/') === normalizeUrl('https://a.com/'), false)
  eq('clean-up: non-web links are left as they are', [normalizeUrl(' javascript:alert(1) '), normalizeUrl('not a url')], ['javascript:alert(1)', 'not a url'])

  const link = (id: string, url: string, o: Partial<CleanLink> = {}): CleanLink => ({
    id, url, title: id, spaceName: 'Work', spaceEmoji: '⚡', stackTitle: 'Dailies', parentId: 's1', index: 0, ...o,
  })
  const links = [
    link('a', 'https://a.com/'),
    link('b', 'https://b.com/'),
    link('c', 'https://A.com', { stackTitle: 'Docs' }),
    link('d', 'https://a.com/?utm_source=news', { spaceName: 'Home', spaceEmoji: '🏠' }),
    link('e', 'https://b.com/page'),
  ]
  const groups = findDuplicates(links)
  eq('clean-up: copies group by the matching form, in board order', groups.map((g) => g.links.map((l) => l.id)), [['a', 'c', 'd']])
  eq('clean-up: every copy after the first is ticked', extraCopies(groups), ['c', 'd'])
  eq('clean-up: duplicates summary', [duplicatesSummary(groups), duplicatesSummary([])], ['1 link saved more than once, 2 extra copies.', 'No link is saved twice.'])
  eq('clean-up: where a copy lives', locationLabel(links[3]), '🏠 Home › Dailies')

  const old = now - 200 * DAY
  const opens = new Map([[normalizeUrl('https://seen.com'), now - 10 * DAY]])
  eq('clean-up: old and never opened is unused', isUnused(link('x', 'https://x.com', { dateAdded: old }), opens, now), true)
  eq('clean-up: added recently is never unused', isUnused(link('x', 'https://x.com', { dateAdded: now - 20 * DAY }), opens, now), false)
  eq('clean-up: an open on the board keeps it', isUnused(link('x', 'https://seen.com/', { dateAdded: old }), opens, now), false)
  eq("clean-up: Chrome's own record counts too", isUnused(link('x', 'https://x.com', { dateAdded: old, dateLastUsed: now - 30 * DAY }), opens, now), false)
  eq('clean-up: an open over six months ago is unused', isUnused(link('x', 'https://x.com', { dateAdded: old, dateLastUsed: now - UNUSED_MS - DAY }), opens, now), true)
  eq('clean-up: no add date, never called unused', isUnused(link('x', 'https://x.com'), opens, now), false)
  eq('clean-up: the later of the two records wins', lastOpened(link('x', 'https://seen.com', { dateLastUsed: now - 50 * DAY }), opens), now - 10 * DAY)
  eq('clean-up: findUnused keeps board order', findUnused([link('p', 'https://p.com', { dateAdded: old }), link('q', 'https://q.com', { dateAdded: now }), link('r', 'https://r.com', { dateAdded: old })], opens, now).map((l) => l.id), ['p', 'r'])
  eq('clean-up: unused summary', [unusedSummary(2), unusedSummary(0)], ['2 links not opened in six months.', 'Nothing older than six months sits unopened.'])
  eq('clean-up: never opened reads plainly', openedWords(0), 'Never opened')
  eq('clean-up: a past open names the month', openedWords(Date.UTC(2025, 2, 15)).startsWith('Last opened '), true)

  eq('clean-up: only web pages are checked', [isCheckable('https://a.com'), isCheckable('http://a.com'), isCheckable('data:text/plain,hi'), isCheckable('chrome-extension://abc/x.html'), isCheckable('javascript:void(0)')], [true, true, false, false, false])
  eq('clean-up: one check per page, the first address as saved', checkTargets([...links, link('j', 'javascript:void(0)')]), ['https://a.com/', 'https://b.com/', 'https://b.com/page'])
  eq('clean-up: a timeout and a failed connection read differently', [readCheckError({ name: 'TimeoutError' }), readCheckError({ name: 'AbortError' }), readCheckError(new TypeError('Failed to fetch'))], ['timeout', 'timeout', 'failed'])
  const results = new Map([[normalizeUrl('https://a.com/'), 'failed' as const], [normalizeUrl('https://b.com/'), 'ok' as const], [normalizeUrl('https://b.com/page'), 'timeout' as const]])
  eq('clean-up: every copy of a dead page is listed', unreachableLinks(links, results).map((l) => l.id), ['a', 'c', 'd', 'e'])
  eq('clean-up: most checks failing means the connection, not the links', [looksOffline(10, 9), looksOffline(10, 3), looksOffline(3, 3)], [true, false, false])
  eq('clean-up: remove button wording', [removeButtonLabel(0), removeButtonLabel(1), removeButtonLabel(12)], ['Remove selected', 'Remove 1 link', 'Remove 12 links'])
  eq('clean-up: the second try asks the same site for its icon', [secondProbe('https://fonts.google.com/icons?x=1'), secondProbe('http://a.com:8080/p'), secondProbe('data:text/plain,hi'), secondProbe('nope')], ['https://fonts.google.com/favicon.ico', 'http://a.com:8080/favicon.ico', null, null])

  // Review fix 7 (3 Nov): the check asks each site's home page once, never the saved page.
  eq('clean-up: the check asks the home page', [siteOf('https://a.com/unsubscribe?token=1'), siteOf('http://b.com:8080/x'), siteOf('data:text/plain,hi'), siteOf('nope')], ['https://a.com/', 'http://b.com:8080/', null, null])
  eq('clean-up: one check per site, every page listed under it', [...groupBySite(['https://a.com/1', 'https://a.com/2', 'https://b.com/', 'javascript:void(0)']).entries()], [['https://a.com/', ['https://a.com/1', 'https://a.com/2']], ['https://b.com/', ['https://b.com/']]])

  // Review fix 8 (3 Nov): every link counts as opened when counting started, so Unused stays
  // empty until six months of real counting exist.
  const since = now - 30 * DAY
  eq('clean-up: nothing is unused in the first six months of counting', isUnused(link('x', 'https://x.com', { dateAdded: old }), opens, now, UNUSED_MS, since), false)
  eq('clean-up: after six months of counting, an unopened link shows', isUnused(link('x', 'https://x.com', { dateAdded: old }), opens, now, UNUSED_MS, now - UNUSED_MS - DAY), true)
  eq('clean-up: findUnused takes the counting start', findUnused([link('p', 'https://p.com', { dateAdded: old })], opens, now, UNUSED_MS, since).length, 0)
  eq('clean-up: still counting', [stillCounting(since, now), stillCounting(now - UNUSED_MS - DAY, now)], [true, false])
  eq('clean-up: the counting note says when the list starts', countingNote(Date.UTC(2026, 10, 3, 12), Date.UTC(2026, 10, 5), 'en-GB').includes('starts on 5 May 2027'), true)
  eq('clean-up: skipped links in the toast', [skippedNote(0), skippedNote(1), skippedNote(2)], [undefined, '1 link had moved off the board and was left alone.', '2 links had moved off the board and were left alone.'])
}

// ---------- 0.7.1: AI tidy ----------
import {
  TIDY_ERRORS,
  TIDY_MAX_LINKS,
  cleanName,
  isNoop,
  markSame,
  readAnswer,
  readPlan,
  runApply,
  runUndo,
  tidyBlock,
  tidyBody,
  tidyInput,
  type BookmarksApi,
  type TidyRecord,
} from '../src/lib/tidyPlan'
import type { Space } from '../src/lib/types'
{
  const bm = (id: string, title = id.toUpperCase(), url = `https://${id}.example/`) => ({ id, title, url, parentStackId: '' })
  const space: Space = {
    id: 'S',
    rawTitle: '🧰 Tools',
    name: 'Tools',
    emoji: '🧰',
    stacks: [
      { id: 'T', title: 'This week', parentSpaceId: 'S', bookmarks: [], todo: { id: 'todo1', anchorId: 'm' } },
      { id: 'A', title: 'A', parentSpaceId: 'S', bookmarks: [bm('a1'), bm('a2', 'https://a2.example/'), bm('a3')] },
      { id: 'E', title: 'Later', parentSpaceId: 'S', bookmarks: [] },
      { id: 'B', title: 'B', parentSpaceId: 'S', bookmarks: [bm('b1'), bm('b2')] },
      { id: 'C', title: 'C', parentSpaceId: 'S', bookmarks: [bm('c1')] },
    ],
  }
  const input = tidyInput(space)
  eq('tidy: links in board order, to-do stacks left out', input.ids, ['a1', 'a2', 'a3', 'b1', 'b2', 'c1'])
  eq('tidy: a title that is just the address goes as no title', input.links[1], { title: '', url: 'https://a2.example/' })
  eq('tidy: every link stack is listed, empty ones too', input.stacks.map((s) => `${s.id}:${s.ids.length}`), ['A:3', 'E:0', 'B:2', 'C:1'])
  const many = { links: Array.from({ length: TIDY_MAX_LINKS + 1 }, () => ({ title: '', url: 'https://x/' })), ids: [], stacks: [] }
  eq('tidy: too few, enough, too many', [tidyBlock({ ...input, links: input.links.slice(0, 3) }), tidyBlock(input), tidyBlock(many)], ['few', null, 'many'])
  const body = tidyBody('x'.repeat(80), input, { key: 'SB-1', activationId: 'act' })
  eq('tidy: the body asks for one space and sends only the key and activation', [body.scope, body.space.length, body.links.length, body.license], ['space', 60, 6, { key: 'SB-1', activationId: 'act' }])
  eq('tidy: names are one line, 40 characters at most, never empty', [cleanName('  Daily\n  tools '), cleanName('y'.repeat(50)).length, cleanName(''), cleanName(null), cleanName('🍳'.repeat(45)).length], ['Daily tools', 40, 'Links', 'Links', 80])

  const board = {
    spaces: [
      { name: 'One', emoji: '1', stacks: [{ name: 'Reading', links: [3, 4, 4] }, { name: 'Tools', links: [2, 5, 99, -1, 1.5] }] },
      { name: 'Two', emoji: '2', stacks: [{ name: 'tools', links: [0, 3] }, { name: 'Empty', links: [] }] },
    ],
    missing: 0,
  }
  eq('tidy: spaces flatten, same names merge, each link once, the rest go to "To sort"', readPlan(board, 6), [
    { name: 'Reading', links: [3, 4] },
    { name: 'Tools', links: [2, 5, 0] },
    { name: 'To sort', links: [1] },
  ])
  eq('tidy: something that isn\'t a board', [readPlan(null, 3), readPlan({ spaces: 'x' }, 3), readPlan({}, 3)], [null, null, null])
  eq('tidy: an empty board puts everything in "To sort"', readPlan({ spaces: [] }, 2), [{ name: 'To sort', links: [0, 1] }])

  const plan = markSame([{ name: 'Reading', links: [4, 3] }, { name: 'Tools', links: [2, 5, 0] }, { name: 'Misc', links: [1] }], input)
  eq('tidy: a stack with exactly the same links is marked, whatever the order', plan.map((p) => p.sameAs ?? '-'), ['B', '-', '-'])
  const same = markSame([{ name: 'A', links: [0, 1, 2] }, { name: 'B', links: [3, 4] }, { name: 'C', links: [5] }], input)
  eq('tidy: the same stacks, names and order change nothing', [isNoop(same, input), isNoop(same.map((p, k) => (k === 1 ? { ...p, name: 'Bee' } : p)), input), isNoop([same[1], same[0], same[2]], input)], [true, false, false])

  eq('tidy: answers become a plan or words', [
    'plan' in readAnswer(200, { ok: true, board }, 6),
    readAnswer(200, { ok: true }, 6),
    readAnswer(402, { reason: 'pro' }, 6),
    readAnswer(429, { reason: 'daily-cap' }, 6),
    readAnswer(429, { reason: 'busy' }, 6),
    readAnswer(503, { reason: 'not-ready' }, 6),
    readAnswer(503, { reason: 'license-check' }, 6),
    readAnswer(422, { reason: 'refused' }, 6),
    readAnswer(400, { reason: 'count' }, 6),
    readAnswer(0, null, 6),
  ], [true, { error: 'answer' }, { error: 'pro' }, { error: 'cap' }, { error: 'busy' }, { error: 'not-ready' }, { error: 'busy' }, { error: 'refused' }, { error: 'too-many' }, { error: 'busy' }])
  eq('tidy: the error words', [TIDY_ERRORS.pro, TIDY_ERRORS.cap, TIDY_ERRORS.busy], ['Your Pro key needs attention', "That's today's limit, try again tomorrow", "Couldn't reach Stackboard, try again in a moment"])

  // An in-memory chrome.bookmarks with Chrome's rules: a same-parent move to a later index lands one
  // earlier (the item is taken out first), an index past the end is refused, and remove() refuses a
  // folder that still has children.
  type Node = { id: string; title: string; url?: string; parent?: string; kids?: string[] }
  const nodes = new Map<string, Node>()
  const put = (id: string, title: string, parent: string | undefined, kids?: string[], url?: string) => nodes.set(id, { id, title, url, parent, kids })
  put('S', 'Tools', undefined, ['T', 'A', 'L', 'E', 'B', 'C'])
  put('T', 'This week', 'S', ['m'])
  put('m', 'Stackboard to-do', 'T', undefined, 'https://getstackboard.com/todo#todo1')
  put('A', 'A', 'S', ['a1', 'a2', 'a3'])
  put('L', 'Loose link', 'S', undefined, 'https://loose.example/')
  put('E', 'Later', 'S', [])
  put('B', 'B', 'S', ['b1', 'b2'])
  put('C', 'C', 'S', ['c1', 'X'])
  put('X', 'Hidden folder', 'C', [])
  for (const [id, p] of [['a1', 'A'], ['a2', 'A'], ['a3', 'A'], ['b1', 'B'], ['b2', 'B'], ['c1', 'C']]) put(id, id, p, undefined, `https://${id}.example/`)
  let next = 0
  const api: BookmarksApi = {
    get: async (id) => {
      const n = nodes.get(id)
      if (!n) throw new Error("Can't find bookmark for id.")
      return [{ id, parentId: n.parent }]
    },
    getChildren: async (id) => (nodes.get(id)!.kids ?? []).map((k) => ({ id: k, title: nodes.get(k)!.title, url: nodes.get(k)!.url })),
    create: async ({ parentId, index, title, url }) => {
      const kids = nodes.get(parentId)!.kids!
      if (index !== undefined && index > kids.length) throw new Error('index out of range')
      const id = `n${++next}`
      put(id, title, parentId, url ? undefined : [], url)
      kids.splice(index ?? kids.length, 0, id)
      return { id }
    },
    move: async (id, { parentId, index }) => {
      const n = nodes.get(id)
      if (!n) throw new Error('no such node')
      const from = nodes.get(n.parent!)!.kids!
      const old = from.indexOf(id)
      from.splice(old, 1)
      const to = nodes.get(parentId)!.kids!
      let at = index ?? to.length
      if (parentId === n.parent && index !== undefined && index > old) at -= 1
      if (at > to.length) throw new Error('index out of range')
      to.splice(at, 0, id)
      n.parent = parentId
    },
    update: async (id, { title }) => {
      if (title !== undefined) nodes.get(id)!.title = title
    },
    remove: async (id) => {
      const n = nodes.get(id)!
      if (n.kids?.length) throw new Error("Can't remove non-empty folder")
      const kids = nodes.get(n.parent!)!.kids!
      kids.splice(kids.indexOf(id), 1)
      nodes.delete(id)
    },
  }
  const shape = (id: string): unknown => {
    const n = nodes.get(id)!
    return n.kids ? { [n.title]: n.kids.map(shape) } : n.title
  }
  const before = JSON.stringify(shape('S'))

  const rec = await runApply(api, 'S', plan, input)
  eq('tidy apply: planned stacks where the first stack was; a reused stack only moves and renames', shape('S'), {
    Tools: [{ 'This week': ['Stackboard to-do'] }, { Reading: ['b1', 'b2'] }, { Tools: ['a3', 'c1', 'a1'] }, { Misc: ['a2'] }, 'Loose link', { Later: [] }],
  })
  // 0.8.0: C kept only an empty folder once c1 moved out, so the folder goes with it (Undo remakes both).
  eq('tidy apply: emptied stacks are removed, with any empty folder left in them', [rec.removed, nodes.has('C'), rec.renamed, rec.created.length], [['A', 'X', 'C'], false, [{ id: 'B', from: 'B' }], 2])
  eq('tidy apply: links keep their ids (they move, nothing is re-made)', ['a1', 'a2', 'a3', 'b1', 'b2', 'c1'].every((id) => nodes.has(id)), true)

  const remade = await runUndo(api, rec)
  eq('tidy undo: the space is exactly as before (only removed stacks and folders have new ids)', [JSON.stringify(shape('S')) === before, remade.size, nodes.get('S')!.kids!.indexOf(remade.get('A')!)], [true, 3, 1])
  eq('tidy undo: links are back in their stacks in their places', [nodes.get(remade.get('A')!)!.kids, nodes.get('B')!.kids, nodes.get(remade.get('C')!)!.kids], [['a1', 'a2', 'a3'], ['b1', 'b2'], ['c1', remade.get('X')]])

  // A run that stopped halfway (here: the third new stack can't be made) still undoes cleanly.
  const half = { spaceId: 'S', children: [], stacks: [], renamed: [], created: [], removed: [] }
  const realCreate = api.create
  let made = 0
  api.create = async (arg) => {
    if (++made === 2) throw new Error('quota')
    return realCreate(arg)
  }
  const input2 = tidyInput({ ...space, stacks: space.stacks.map((s) => (remade.has(s.id) ? { ...s, id: remade.get(s.id)! } : s)) })
  const plan2 = markSame([{ name: 'One', links: [0] }, { name: 'Two', links: [1, 2] }, { name: 'Three', links: [3, 4, 5] }], input2)
  const failed = await runApply(api, 'S', plan2, input2, half).then(() => 'ok', (e: Error) => e.message)
  api.create = realCreate
  await runUndo(api, half)
  eq('tidy undo: a run that failed halfway is put back too', [failed, JSON.stringify(shape('S')) === before], ['quota', true])

  // Review fix 10 (3 Nov): a link that left the space between the preview and Apply (another tab,
  // Chrome's bookmark manager) is skipped, never pulled back in.
  put('OUT', 'Elsewhere', undefined, [])
  const plan3 = markSame([{ name: 'Everything', links: [0, 1, 2, 3, 4, 5] }], input2)
  await api.move('b2', { parentId: 'OUT' })
  const rec3 = await runApply(api, 'S', plan3, input2)
  eq('tidy apply: a link that left the space since the preview stays where it went', [rec3.skipped, nodes.get('b2')!.parent], [['b2'], 'OUT'])
  const remade3 = await runUndo(api, rec3)
  await api.move('b2', { parentId: remade3.get('B') ?? 'B', index: 1 })
  eq('tidy undo: the rest of the space comes back exactly', JSON.stringify(shape('S')) === before, true)
}

// ---------- 0.9.0: time of day, moving wallpapers, stack colours (Pro looks) ----------
import { DAY_ENDS as todEnds, DAY_STARTS as todStarts, schemeNow as todSchemeNow, timeScheme as todTimeScheme } from '../src/lib/appearance'
import { WALLPAPERS as todWallpapers, lookMirror as todLookMirror, mergeLooks as todMergeLooks, parseLooks as todParseLooks } from '../src/lib/looks'
import {
  QUICK_ICONS as styleQuickIcons,
  STACK_COLORS as styleColors,
  buildStackTitle as styleBuildTitle,
  chipColors as styleChip,
  isStackMarker as styleIsMarker,
  parseStackColor as styleParseColor,
  splitStackTitle as styleSplitTitle,
  stackColorFromUrl as styleColorFromUrl,
  stackColorUrl as styleColorUrl,
} from '../src/lib/stackStylePlan'
import { backupStack as styleBackupStack, mapTree as styleMapTree, writeBackupStack as styleWriteBackupStack, writeStackColor as styleWriteColor } from '../src/lib/folderPlan'
import { boardLinks as styleBoardLinks } from '../src/lib/cleanupPlan'
import { isShareableUrl as styleShareable } from '../src/lib/sharePlan'
{
  // Time of day: light from 07:00, dark from 19:00, by the clock; a one-version palette keeps its own.
  eq('time of day: light from 07:00, dark from 19:00', [0, 6, 7, 12, 18, 19, 23].map(todTimeScheme), ['dark', 'dark', 'light', 'light', 'light', 'dark', 'dark'])
  eq('time of day: hours (theme-boot.js repeats them)', [todStarts, todEnds], [7, 19])
  eq(
    'time of day: the clock picks the scheme in place of the mode',
    [todSchemeNow('dark', 'stackboard', false, true, 10), todSchemeNow('light', 'stackboard', false, true, 22), todSchemeNow('system', 'nord', false, true, 10), todSchemeNow('light', 'stackboard', true, false, 22)],
    ['light', 'dark', 'dark', 'light'],
  )
  eq(
    'time of day: stored only when on, and switching it off drops it',
    [todParseLooks({ timeOfDay: true }).timeOfDay, 'timeOfDay' in todParseLooks({ timeOfDay: false }), 'timeOfDay' in todMergeLooks(todParseLooks({ timeOfDay: true }), { timeOfDay: false }), 'timeOfDay' in todParseLooks({ timeOfDay: 'yes' })],
    [true, false, false, false],
  )
  eq('time of day: the boot copy carries it only with Pro', [todLookMirror(todParseLooks({ timeOfDay: true }), true).timeOfDay, 'timeOfDay' in todLookMirror(todParseLooks({ timeOfDay: true }), false)], [true, false])

  // Moving wallpapers: slow loops that move only transform, still under reduced motion.
  const moving = todWallpapers.filter((w) => w.moving).map((w) => w.id)
  eq('moving wallpapers: Drift, Tide and Orbit', moving, ['drift', 'tide', 'orbit'])
  eq(
    'moving wallpapers: each loop takes a minute or more',
    moving.filter((id) => {
      const m = new RegExp(`animation: wp-${id} (\\d+)s`).exec(indexCss)
      return !m || Number(m[1]) < 60
    }),
    [],
  )
  eq(
    'moving wallpapers: keyframes move transform and nothing else',
    moving.filter((id) => {
      const at = indexCss.indexOf(`@keyframes wp-${id}`)
      const body = at < 0 ? '' : indexCss.slice(at, indexCss.indexOf('\n}', at))
      return !/transform/.test(body) || /background|opacity|left:|top:|width|height/.test(body)
    }),
    [],
  )
  eq(
    'moving wallpapers: reduced motion holds them still',
    /prefers-reduced-motion: reduce\)\s*\{\s*:root\[data-bg="wallpaper"\] body::before,\s*\[data-wallpaper-preview\]::before\s*\{\s*animation: none !important;/.test(indexCss),
    true,
  )

  // Stack colours: Chrome's tab-group colours, kept as a marker bookmark in the stack folder.
  eq("stack colours: the nine tab-group colours, in Chrome's order", styleColors.map((c) => c.id), ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'])
  eq('stack colours: every colour round-trips through its marker', styleColors.filter((c) => styleColorFromUrl(styleColorUrl(c.id)) !== c.id).map((c) => c.id), [])
  eq(
    'stack colours: markers are known by address, junk is no colour',
    [
      styleIsMarker('https://getstackboard.com/stack#c=blue'),
      styleIsMarker('https://www.getstackboard.com/stack/#c=teal'),
      styleIsMarker('https://getstackboard.com/todo#abcdefghijklmnop'),
      styleIsMarker('https://example.com/stack#c=blue'),
      styleColorFromUrl('https://getstackboard.com/stack#c=teal'),
      styleParseColor('BLUE'),
      styleParseColor(3),
    ],
    [true, true, false, false, null, null, null],
  )
  eq(
    'stack colours: label text clears 4.5:1 on every colour, light and dark',
    styleColors.flatMap((c) => (['light', 'dark'] as const).filter((s) => contrastRatio(styleChip(c.id, s).fg, styleChip(c.id, s).bg) < 4.5).map((s) => `${c.id} ${s}`)),
    [],
  )
  eq('stack icons: the leading emoji is the icon', [styleSplitTitle('📚 Reading'), styleSplitTitle('Reading'), styleSplitTitle('📚')], [{ icon: '📚', name: 'Reading' }, { icon: null, name: 'Reading' }, { icon: null, name: '📚' }])
  eq('stack icons: building a title', [styleBuildTitle('📚', 'Reading'), styleBuildTitle(null, 'Reading'), styleBuildTitle('📚', '  '), styleBuildTitle('  ', ' Docs ')], ['📚 Reading', 'Reading', '📚', 'Docs'])
  eq('stack icons: each quick pick reads back as the icon', styleQuickIcons.filter((e) => styleSplitTitle(`${e} Docs`).icon !== e), [])

  const styled = {
    id: 'r',
    title: 'Stackboard',
    children: [
      {
        id: 's',
        title: '🧪 Space',
        index: 0,
        children: [
          {
            id: 'a',
            title: 'Docs',
            index: 0,
            children: [
              { id: 'm', title: 'Stackboard stack colour', url: 'https://getstackboard.com/stack#c=blue', index: 0 },
              { id: 'l1', title: 'One', url: 'https://one.example/', index: 1 },
            ],
          },
          {
            id: 'b',
            title: 'List',
            index: 1,
            children: [
              { id: 't', title: 'Stackboard to-do list', url: 'https://getstackboard.com/todo#abcdefghijklmnop', index: 0 },
              { id: 'm2', title: 'Stackboard stack colour', url: 'https://getstackboard.com/stack#c=green', index: 1 },
            ],
          },
          {
            id: 'c',
            title: 'Plain',
            index: 2,
            children: [
              { id: 'm3', title: 'x', url: 'https://getstackboard.com/stack#c=teal', index: 0 },
              { id: 'l2', title: 'Two', url: 'https://two.example/', index: 1 },
            ],
          },
        ],
      },
    ],
  }
  const [docs, list, plain] = styleMapTree(styled).spaces[0].stacks
  eq(
    'stack colours: the marker colours its stack and is never a link',
    [docs.color, docs.bookmarks.map((b) => b.id), list.color, !!list.todo, plain.color ?? null, plain.bookmarks.map((b) => b.id)],
    ['blue', ['l1'], 'green', true, null, ['l2']],
  )
  eq('stack colours: backups carry the colour', [styleBackupStack(docs).color, 'color' in styleBackupStack(plain)], ['blue', false])
  const made: Array<{ parentId: string; title: string; url?: string }> = []
  const api = {
    create: async (a: { parentId: string; title: string; url?: string }) => {
      made.push(a)
      return { id: `n${made.length}` }
    },
  }
  await styleWriteBackupStack(api, 'sp', { name: 'Docs', bookmarks: [{ title: 'One', url: 'https://one.example/' }], color: 'blue' })
  await styleWriteColor(api, 'x', 'teal')
  eq('stack colours: a restore writes the marker last and skips an unknown colour', made.map((m) => m.url ?? m.title), ['Docs', 'https://one.example/', 'https://getstackboard.com/stack#c=blue'])
  eq('stack colours: clean-up never lists a marker', styleBoardLinks(styled).map((l) => l.id), ['l1', 'l2'])
  eq(
    'stack colours: a marker never travels in a share link',
    [styleShareable('https://getstackboard.com/stack#c=blue'), styleShareable('https://getstackboard.com/stacks'), pageIsShareableUrl('https://getstackboard.com/stack#c=blue')],
    [false, true, false],
  )
}

// ---------- 0.8.0: Teams company space ----------
{
  const policy = {
    companyName: '  Acme   Corp ',
    spaces: [
      {
        name: 'Company',
        emoji: '🏢',
        stacks: [
          {
            name: 'Tools',
            links: [
              { title: 'Intranet', url: 'https://intranet.example.com' },
              { title: 'Bad', url: 'javascript:alert(1)' },
              { title: 'File', url: 'file:///C:/secret.txt' },
              { title: '', url: 'http://wiki.example.com/start' },
            ],
          },
          { name: 'Empty', links: [{ title: 'x', url: 'chrome://settings' }] },
        ],
      },
      { name: 'Sales', emoji: 'Sales team', stacks: [{ name: 'CRM', links: [{ title: 'CRM', url: 'https://crm.example.com/' }] }] },
      { name: '   ', stacks: [] },
    ],
    announcement: { text: 'Benefits enrolment closes Friday', url: 'https://hr.example.com/benefits' },
  }
  const c = parseManagedConfig(policy)
  eq('teams: company name is tidied', c.companyName, 'Acme Corp')
  eq('teams: spaces keep policy order, nameless ones go', c.spaces.map((s) => s.name), ['Company', 'Sales'])
  eq('teams: only http(s) links survive', c.spaces[0].stacks[0].links.map((l) => l.url), ['https://intranet.example.com/', 'http://wiki.example.com/start'])
  eq('teams: a link without a title shows its address', c.spaces[0].stacks[0].links[1].title, 'http://wiki.example.com/start')
  eq('teams: a stack with no usable links is dropped', c.spaces[0].stacks.map((s) => s.name), ['Tools'])
  eq('teams: a word is not an emoji', c.spaces[1].emoji, COMPANY_EMOJI)
  eq('teams: ManagedBookmarks folder shows unless turned off', [c.showManagedBookmarks, parseManagedConfig({ showManagedBookmarks: false }).showManagedBookmarks], [true, false])
  eq('teams: junk policy is an empty config', [parseManagedConfig(null), parseManagedConfig('x'), parseManagedConfig({ spaces: 'nope' })].map(isEmptyConfig), [true, true, true])
  eq('teams: label falls back to Company', [companyLabel(c), companyLabel(parseManagedConfig({}))], ['Acme Corp', 'Company'])

  // Policy values can arrive wrapped: the Google Admin {"Value": ...} form or a JSON string (registry, plist).
  const wrapped = parseManagedConfig({
    companyName: { Value: 'Wrapped' },
    spaces: JSON.stringify([{ name: 'From JSON', stacks: [{ name: 'S', links: [{ title: 'A', url: 'https://a.example.com/' }] }] }]),
    showManagedBookmarks: { Value: false },
  })
  eq('teams: admin-console and JSON-string values unwrap', [wrapped.companyName, wrapped.spaces[0]?.name, wrapped.showManagedBookmarks], ['Wrapped', 'From JSON', false])

  const many = parseManagedConfig({
    spaces: Array.from({ length: 40 }, (_, i) => ({ name: `S${i}`, stacks: [{ name: 'L', links: Array.from({ length: 500 }, (_, k) => ({ title: `${k}`, url: `https://e.example.com/${k}` })) }] })),
  })
  eq('teams: sizes are capped', [many.spaces.length, many.spaces[0].stacks[0].links.length], [MANAGED_LIMITS.spaces, MANAGED_LIMITS.links])
  eq('teams: very long names are cut', parseManagedConfig({ companyName: 'x'.repeat(500) }).companyName?.length, MANAGED_LIMITS.name)
  eq('teams: safeUrl', [safeUrl(' https://a.example.com '), safeUrl('HTTPS://B.example.com/x'), safeUrl('ftp://a'), safeUrl('data:text/html,hi'), safeUrl(42)], ['https://a.example.com/', 'https://b.example.com/x', null, null, null])

  const spaces = companySpaces(c)
  eq('teams: company spaces get co: ids and read-only flags', spaces.map((s) => [s.id, s.company, s.stacks[0].id, s.stacks[0].readOnly, s.stacks[0].bookmarks[0].id, s.stacks[0].bookmarks[0].readOnly]), [
    ['co:p:0', true, 'co:p:0:0', true, 'co:p:0:0:0', true],
    ['co:p:1', true, 'co:p:1:0', true, 'co:p:1:0:0', true],
  ])
  eq('teams: company links never show the new-link accent', spaces[0].stacks[0].bookmarks.every((b) => b.batch === true && b.dateAdded === undefined), true)

  // Chrome's ManagedBookmarks folder: loose links make a stack named after it, subfolders stacks by path.
  const folder = {
    id: '9',
    title: 'Acme links',
    children: [
      { id: '10', title: 'Portal', url: 'https://portal.example.com/' },
      { id: '11', title: 'HR', children: [{ id: '12', title: 'Payroll', url: 'https://pay.example.com/' }, { id: '13', title: 'Forms', children: [{ id: '14', title: 'Leave', url: 'https://leave.example.com/' }] }] },
      { id: '15', title: 'Bookmarklet', url: 'javascript:void(0)' },
      { id: '16', title: 'Empty', children: [] },
    ],
  }
  const mb = managedFolderSpace(folder)
  eq('teams: ManagedBookmarks folder becomes one read-only space', [mb?.id, mb?.name, mb?.company, mb?.stacks.map((s) => s.title)], ['co:mb:9', 'Acme links', true, ['Acme links', 'HR', 'HR › Forms']])
  eq('teams: its links are read-only and bookmarklets are skipped', mb?.stacks.flatMap((s) => s.bookmarks.map((b) => `${b.readOnly}:${b.url}`)), ['true:https://portal.example.com/', 'true:https://pay.example.com/', 'true:https://leave.example.com/'])
  eq('teams: an empty ManagedBookmarks folder shows nothing', managedFolderSpace({ id: '1', title: 'Managed', children: [] }), null)

  const ann = parseAnnouncement(policy.announcement)
  eq('teams: announcement without an id gets a stable hash id', [ann?.id, ann?.id === parseAnnouncement(policy.announcement)?.id, ann?.dismissible], [`h${textHash('Benefits enrolment closes Friday\nhttps://hr.example.com/benefits')}`, true, true])
  eq('teams: a new text is a new announcement', parseAnnouncement({ text: 'Other' })?.id !== ann?.id, true)
  eq('teams: announcement keeps its own id and can be pinned', parseAnnouncement({ id: 'q4', text: 'Hi', dismissible: false }), { id: 'q4', text: 'Hi', dismissible: false })
  eq('teams: an empty or unsafe announcement link', [parseAnnouncement({ text: '  ' }), parseAnnouncement({ text: 'Hi', url: 'javascript:x' })?.url], [null, undefined])
  eq('teams: dismissed announcements hide, pinned ones stay', [showAnnouncement(ann, []), showAnnouncement(ann, [ann!.id]), showAnnouncement({ id: 'p', text: 'x', dismissible: false }, ['p']), showAnnouncement(null, [])], [true, false, true, false])
  eq('teams: dismissal list parses and caps', [parseDismissed('["a",1,"b"]'), parseDismissed('nope'), parseDismissed(null), addDismissed(Array.from({ length: DISMISSED_MAX }, (_, i) => `x${i}`), 'new').length], [['a', 'b'], [], [], DISMISSED_MAX])
  eq('teams: dismissing twice keeps one entry', addDismissed(['a', 'b'], 'a'), ['b', 'a'])
}

import { DAY_SETS, MAX_RULES, daysPreset, minutesOf, newRule, parseRules, ruleMatches, scheduledSpace, spaceFor } from '../src/lib/schedulePlan'
import { FOCUS_MAX, cleanFocus, focusFor, stripOn, stripShown } from '../src/lib/todayStripPlan'
import { ACTIONS, COMMAND_CAPS, commandItems, nameScore, stepIndex, type CommandAction } from '../src/lib/commandPlan'

// ---------- 0.9.0: Today strip, spaces by time, command bar (Pro) ----------
{
  // 2 Nov 2026 is a Monday.
  const at = (day: number, h: number, m = 0) => new Date(2026, 10, day, h, m)
  eq('schedule: times read as minutes, anything else is no time', [minutesOf('09:30'), minutesOf('00:00'), minutesOf('23:59'), minutesOf('24:00'), minutesOf('9:30'), minutesOf(570)], [570, 0, 1439, null, null, null])
  eq('schedule: day sets name their preset', [daysPreset([1, 2, 3, 4, 5]), daysPreset([5, 4, 3, 2, 1]), daysPreset([0, 6]), daysPreset(DAY_SETS.every), daysPreset([1, 3])], ['weekdays', 'weekdays', 'weekends', 'every', 'pick'])
  const work = { space: 'Work', days: [...DAY_SETS.weekdays], from: '09:00', to: '18:00' }
  const rules = parseRules({
    v: 1,
    rules: [work, { space: '', days: [1], from: '09:00', to: '10:00' }, { space: 'X', days: [], from: '09:00', to: '10:00' }, { space: 'Y', days: [9], from: '09:00', to: '10:00' }, { space: 'Z', days: [1], from: '9am', to: '10:00' }, { space: 'Home', days: [0, 6], from: '00:00', to: '00:00' }, { space: 'A', days: [1], from: '07:00', to: '08:00' }, { space: 'B', days: [1], from: '07:00', to: '08:00' }],
  })
  eq('schedule: broken rules drop out and three is the most', rules.map((r) => r.space), ['Work', 'Home', 'A'])
  eq('schedule: no stored rules', [parseRules(null), parseRules({ rules: 'x' })], [[], []])
  eq('schedule: MAX_RULES is three', MAX_RULES, 3)
  eq('schedule: weekdays 9 to 6 covers Monday morning, up to six', [ruleMatches(work, at(2, 10, 30)), ruleMatches(work, at(2, 9)), ruleMatches(work, at(2, 17, 59)), ruleMatches(work, at(2, 18)), ruleMatches(work, at(2, 8, 59)), ruleMatches(work, at(7, 10, 30))], [true, true, true, false, false, false])
  const night = { space: 'Night', days: [...DAY_SETS.weekdays], from: '22:00', to: '06:00' }
  eq('schedule: a rule past midnight counts from the day it started', [ruleMatches(night, at(2, 23)), ruleMatches(night, at(3, 5)), ruleMatches(night, at(7, 5)), ruleMatches(night, at(8, 5)), ruleMatches(night, at(2, 5)), ruleMatches(night, at(2, 12))], [true, true, true, false, false, false])
  const weekend = { space: 'Home', days: [...DAY_SETS.weekends], from: '00:00', to: '00:00' }
  eq('schedule: the same start and end is all day', [ruleMatches(weekend, at(7, 15)), ruleMatches(weekend, at(8, 0)), ruleMatches(weekend, at(2, 15))], [true, true, false])
  const spaces = [{ id: '1', name: 'Work' }, { id: '2', name: 'Home' }]
  const both = [work, { space: 'Home', days: [...DAY_SETS.every], from: '00:00', to: '00:00' }]
  eq('schedule: the first matching rule picks the space', [scheduledSpace(both, spaces, at(2, 10, 30)), scheduledSpace(both, spaces, at(2, 20)), scheduledSpace([], spaces, at(2, 10))], ['1', '2', null])
  eq('schedule: a rule whose space is gone is skipped', scheduledSpace([{ ...work, space: 'Gone' }, both[1]], spaces, at(2, 10, 30)), '2')
  eq('schedule: spaces match by name, ignoring case and spaces', [spaceFor({ ...work, space: ' work ' }, spaces)?.id, spaceFor({ ...work, space: 'Play' }, spaces)], ['1', null])
  eq('schedule: a new rule starts on the first space, weekdays 9 to 6', [newRule(spaces), newRule([]).space], [{ space: 'Work', days: [1, 2, 3, 4, 5], from: '09:00', to: '18:00' }, ''])

  eq('today strip: the focus belongs to its day', [focusFor({ day: '2026-11-03', text: ' Ship 0.9.0 ' }, '2026-11-03'), focusFor({ day: '2026-11-02', text: 'Old' }, '2026-11-03'), focusFor(null, '2026-11-03'), focusFor({ day: '2026-11-03', text: 5 }, '2026-11-03')], ['Ship 0.9.0', '', '', ''])
  eq('today strip: one line, capped, emoji kept whole', [cleanFocus('a\n  b '), cleanFocus('x'.repeat(200)).length, [...cleanFocus('\u{1F600}'.repeat(150))].length], ['a b', FOCUS_MAX, FOCUS_MAX])
  eq('today strip: on only when stored as on', [stripOn({ on: true }), stripOn({ on: 'yes' }), stripOn(undefined)], [true, false, false])
  eq('today strip: three shown, the rest counted', [stripShown([1, 2, 3, 4, 5]), stripShown([1])], [{ shown: [1, 2, 3], more: 2 }, { shown: [1], more: 0 }])

  eq('command bar: word starts count double, every term must match', [nameScore('Open Settings', 'set'), nameScore('Open Settings', 'ttings'), nameScore('Open Settings', 'open xyz'), nameScore('Open Settings', '  ')], [2, 1, 0, 0])
  const bm = (id: string, title: string, url: string, stack: string) => ({ id, title, url, parentStackId: stack })
  const tree = {
    rootId: 'r',
    spaces: [
      {
        id: 's1', rawTitle: '\u{1F4BC} Work', name: 'Work', emoji: '\u{1F4BC}',
        stacks: [
          { id: 't1', title: 'Docs', parentSpaceId: 's1', folders: [], bookmarks: [bm('b1', 'Design doc', 'https://docs.example.com/design', 't1'), bm('b2', 'Workday', 'https://workday.example.com/', 't1')] },
          { id: 't2', title: 'Homework', parentSpaceId: 's1', folders: [], bookmarks: [] },
        ],
      },
      {
        id: 's2', rawTitle: '\u{1F3E0} Home', name: 'Home', emoji: '\u{1F3E0}',
        stacks: [{ id: 't3', title: 'Reading', parentSpaceId: 's2', folders: [], bookmarks: Array.from({ length: 10 }, (_, i) => bm(`r${i}`, `Article ${i}`, `https://read.example.com/${i}`, 't3')) }],
      },
    ],
  }
  const all = new Set<CommandAction>(ACTIONS.map((a) => a.id))
  const label = (it: ReturnType<typeof commandItems>[number]) =>
    it.kind === 'action' ? `action:${it.id}` : it.kind === 'space' ? `space:${it.space.name}` : it.kind === 'stack' ? `stack:${it.stack.title}` : `link:${it.bookmark.title}`
  eq('command bar: with no query, the actions on offer and then the spaces', commandItems({ tree, query: '', available: new Set<CommandAction>(['new-space', 'settings']) }).map(label), ['action:new-space', 'action:settings', 'space:Work', 'space:Home'])
  eq('command bar: an action asked for by name comes first', commandItems({ tree, query: 'dark', available: all }).map(label)[0], 'action:dark')
  eq('command bar: actions match their other words too', commandItems({ tree, query: 'theme', available: all }).map(label), ['action:light', 'action:dark'])
  eq('command bar: a stack named for the query comes before an action found only by a related word', commandItems({ tree, query: 'do', available: all }).map(label).slice(0, 2), ['stack:Docs', 'action:new-stack'])
  eq('command bar: spaces, then stacks, then links', commandItems({ tree, query: 'work', available: all }).map(label), ['space:Work', 'stack:Homework', 'link:Workday', 'link:Design doc'])
  eq('command bar: an action not on offer never lists', commandItems({ tree, query: 'tidy', available: new Set<CommandAction>(['settings']) }).map(label), [])
  eq('command bar: links stop at the cap', commandItems({ tree, query: 'article', available: all }).filter((i) => i.kind === 'link').length, COMMAND_CAPS.link)
  eq('command bar: arrows wrap at both ends', [stepIndex(0, -1, 5), stepIndex(4, 1, 5), stepIndex(2, 1, 5), stepIndex(0, 1, 0)], [4, 0, 3, 0])
}

// ---------- 0.8.0: share a stack ----------
{
  const stack = {
    title: 'Reading list',
    links: [
      { title: 'Example', url: 'https://example.com/' },
      { title: 'Docs', url: 'https://docs.example.org/a?b=1#c' },
      { title: 'https://plain.example.net/', url: 'https://plain.example.net/' },
      { title: 'Again', url: 'https://example.com/' },
      { title: 'Script', url: 'javascript:alert(1)' },
      { title: 'Data', url: 'data:text/html,<b>x</b>' },
      { title: 'Chrome page', url: 'chrome://settings/' },
    ],
  }
  const made = await encodeShare(stack)
  const hash = made ? made.url.slice(made.url.indexOf('#') + 1) : ''
  eq('share: the link points at the share page with the stack in the hash', !!made && made.url.startsWith(SHARE_PAGE + '#') && /^[A-Za-z0-9_-]+$/.test(hash), true)
  eq('share: web links only, a URL once', made && [made.links, made.total], [3, 3])
  const back = await decodeShare(hash)
  eq('share: round trip keeps the title and links', back, {
    title: 'Reading list',
    links: [
      { title: 'Example', url: 'https://example.com/' },
      { title: 'Docs', url: 'https://docs.example.org/a?b=1#c' },
      { title: 'https://plain.example.net/', url: 'https://plain.example.net/' },
    ],
  })
  eq('share: the page decodes the extension link the same way', await pageDecodeShare('#' + hash), back)
  eq('share: a leading # is fine', await decodeShare('#' + hash), back)

  eq('share: http and https only', [isShareableUrl('https://a.com/'), isShareableUrl('http://a.com/x'), isShareableUrl('javascript:alert(1)'), isShareableUrl('data:text/plain,hi'), isShareableUrl('file:///C:/x'), isShareableUrl('chrome://flags'), isShareableUrl('https://user:pw@a.com/'), isShareableUrl('not a url')], [true, true, false, false, false, false, false, false])
  eq('share: a hand-made payload loses its script links', parseSharePayload({ v: 1, t: 'x', l: [['bad', 'javascript:alert(1)'], ['ok', 'https://ok.com/'], ['vb', 'vbscript:msgbox'], 'junk', [1, 2]] }), { title: 'x', links: [{ title: 'ok', url: 'https://ok.com/' }] })
  eq('share: junk is no stack', [parseSharePayload(null), parseSharePayload([]), parseSharePayload({ v: 2, t: 'x', l: [['a', 'https://a.com/']] }), parseSharePayload({ v: 1, t: 'x', l: [] }), parseSharePayload({ v: 1, t: 'x', l: [['a', 'javascript:x']] })], [null, null, null, null, null])
  eq('share: junk hashes decode to nothing', [await decodeShare(''), await decodeShare('#'), await decodeShare('!!!'), await decodeShare('AAAA'), await decodeShare('x'.repeat(MAX_SHARE_URL * 3)), await pageDecodeShare('%%%')], [null, null, null, null, null, null])
  // Review batch 2, finding 5: a to-do stack's marker bookmark never travels, either way.
  const marker = 'https://getstackboard.com/todo#abcd1234abcd1234'
  eq('share: the to-do marker is not a shareable link (extension and page)', [isShareableUrl(marker), isShareableUrl('https://www.getstackboard.com/todo/#x'), pageIsShareableUrl(marker), isShareableUrl('https://getstackboard.com/todos')], [false, false, false, true])
  const withMarker = await encodeShare({ title: 'Mixed', links: [{ title: 'Marker', url: marker }, { title: 'Ok', url: 'https://ok.example.com/' }] })
  eq('share: encoding leaves the marker out', withMarker?.links, 1)
  const sneaky = bytesToBase64Url(await deflate(JSON.stringify({ v: 1, t: 'Sneaky', l: [['Marker', marker], ['Ok', 'https://ok.example.com/']] })))
  eq('share: decoding drops a marker someone put in by hand (extension and page)', [(await decodeShare(sneaky))?.links.map((l) => l.url), (await pageDecodeShare(sneaky))?.links.map((l: { url: string }) => l.url)], [['https://ok.example.com/'], ['https://ok.example.com/']])
  const notJson = bytesToBase64Url(await deflate('this is not json'))
  eq('share: valid deflate that isn\'t JSON decodes to nothing', [await decodeShare(notJson), await pageDecodeShare(notJson)], [null, null])
  const bomb = bytesToBase64Url(await deflate('{"v":1,"t":"' + 'a'.repeat(400_000) + '","l":[["a","https://a.com/"]]}'))
  eq('share: an oversized payload is refused before it is parsed', [bomb.length < MAX_SHARE_URL, await decodeShare(bomb), await pageDecodeShare(bomb)], [true, null, null])

  const hidden = String.fromCharCode(0x202e) + 'gnp.exe' + String.fromCharCode(0x200b) + ' tab\u0007name'
  eq('share: titles lose control and direction characters', shareCleanText(hidden), 'gnp.exe tab name')
  eq('share: titles are capped', shareCleanText('x'.repeat(500)).length, SHARE_MAX_TITLE)
  const many = Array.from({ length: SHARE_MAX_LINKS + 50 }, (_, i) => ['t' + i, `https://e.com/${i}`])
  eq('share: at most 500 links come out of a payload', parseSharePayload({ v: 1, t: 'x', l: many })?.links.length, SHARE_MAX_LINKS)
  eq('share: a title equal to its URL travels empty', JSON.parse(sharePayload({ title: 'T', links: [{ title: 'https://a.com/', url: 'https://a.com/' }] })).l, [['', 'https://a.com/']])

  // Random-looking paths so deflate can't shrink them much: the link has to stop at the cap.
  const big = { title: 'Big', links: Array.from({ length: 400 }, (_, i) => ({ title: `Page ${i} ${Math.random().toString(36).slice(2)}`, url: `https://site${i}.example.com/${Math.random().toString(36).slice(2)}/${Math.random().toString(36).slice(2)}` })) }
  const cut = await encodeShare(big)
  const cutBack = cut ? await decodeShare(cut.url.split('#')[1]) : null
  eq('share: a big stack carries the first links that fit in 8 KB', !!cut && cut.url.length <= MAX_SHARE_URL && cut.links < cut.total && cut.total === 400 && cutBack?.links.length === cut.links && cutBack?.links[0].url === big.links[0].url, true)
  eq('share: nothing to share without a web link', await encodeShare({ title: 'x', links: [{ title: 'a', url: 'chrome://flags' }] }), null)
  eq('share: toast wording', [shareNote({ links: 3, total: 3 }).title, shareNote({ links: 1, total: 1 }).title, shareNote({ links: 120, total: 400 }).title, shareNote({ links: 3, total: 3 }).detail], ['3 links', '1 link', '120 of 400 links', "Anyone with the link sees a page with the stack's name, link titles and addresses. They don't need Stackboard."])
  eq('share: the page draws a letter, never a favicon request', [pageMonogram('https://www.github.com/x'), pageMonogram('https://docs.google.com/'), pageMonogram('https://a.co/')], ['G', 'G', 'A'])
}

import type { StackableTree as SaveTree } from '../src/lib/types'
import { canAskAi, fileBody, fileTargets, readPick, siteOf as fileSiteOf, suggestStack, words as titleWords } from '../src/lib/filePlan'
import { BACKUP_KEEP, backupFileName, backupsToPrune, lastBackupText, parseBackupId } from '../src/lib/backupPlan'

// ---------- 0.9.0: suggested stack when saving, backup to a folder ----------
{
  const link = (id: string, url: string, stack: string) => ({ id, title: id, url, parentStackId: stack })
  const stack = (id: string, title: string, space: string, urls: string[], extra: object = {}) => ({
    id,
    title,
    parentSpaceId: space,
    bookmarks: urls.map((u, i) => link(`${id}-${i}`, u, id)),
    ...extra,
  })
  const space = (id: string, emoji: string, name: string, stacks: unknown[], extra: object = {}) => ({ id, rawTitle: `${emoji} ${name}`, name, emoji, stacks, ...extra })
  const tree = {
    rootId: 'r',
    spaces: [
      space('c', '🏢', 'Company', [stack('c1', 'Tools', 'c', ['https://www.allrecipes.com/a', 'https://www.allrecipes.com/b'])], { company: true }),
      space('w', '💼', 'Work', [
        stack('w1', 'Docs', 'w', ['https://docs.google.com/1', 'https://docs.google.com/2']),
        stack('w2', 'Meetings', 'w', ['https://zoom.us/j/1', 'https://docs.google.com/3']),
        stack('w3', 'Plan', 'w', [], { todo: { id: 't', anchorId: 'a' } }),
      ]),
      space('k', '🍳', 'Cooking', [stack('k1', 'Recipes', 'k', ['https://www.allrecipes.com/x']), stack('k2', 'Groceries', 'k', ['https://shop.example.com/'])]),
      space('s', '📥', 'Stash', [stack('s1', 'Stashed Nov 2', 's', ['https://www.allrecipes.com/1', 'https://allrecipes.com/2', 'https://www.allrecipes.com/3'])]),
    ],
  } as unknown as SaveTree

  eq('file: a site is its host without www', [fileSiteOf('https://www.Example.com/a?b=1'), fileSiteOf('http://sub.example.com'), fileSiteOf('chrome://flags'), fileSiteOf('not a link')], ['example.com', 'sub.example.com', '', ''])
  eq('file: title words, common words and numbers left out, plurals folded', titleWords('The Best Chicken Recipes for 2026 | Allrecipes: groceries'), ['chicken', 'recipe', 'allrecipe', 'grocery'])
  eq('file: save targets skip company spaces and to-do stacks, Stash last', fileTargets(tree).map((t) => t.path), [
    'Work › Docs',
    'Work › Meetings',
    'Cooking › Recipes',
    'Cooking › Groceries',
    'Stash › Stashed Nov 2',
  ])
  const site = suggestStack(tree, { url: 'https://www.allrecipes.com/recipe/9', title: 'Garlic chicken' })
  eq('file: the stack holding links from the same site wins, Stash and company spaces aside', [site?.stackId, site?.reason, site?.path], ['k1', 'site', 'Cooking › Recipes'])
  eq('file: most links from the site wins', suggestStack(tree, { url: 'https://docs.google.com/document/d/x', title: 'Weekly sync notes' })?.stackId, 'w1')
  const byWords = suggestStack(tree, { url: 'https://new.example.org/list', title: 'My grocery list for the week' })
  eq('file: with no site match, the stack name matching the title', [byWords?.stackId, byWords?.reason], ['k2', 'words'])
  eq('file: a space name alone is not enough', suggestStack(tree, { url: 'https://new.example.org/', title: 'Cooking class schedule' }), null)
  eq('file: nothing in common, no suggestion', suggestStack(tree, { url: 'https://new.example.org/', title: 'Passport renewal' }), null)
  eq('file: browser pages and an empty board get none', [suggestStack(tree, { url: 'chrome://settings', title: 'Settings' }), suggestStack(null, { url: 'https://a.example/', title: 'Docs' })], [null, null])
  const tie = { rootId: 'r', spaces: [space('x', '🧪', 'Test', [stack('a', 'A', 'x', ['https://site.example/1']), stack('b', 'B', 'x', ['https://site.example/2'])])] } as unknown as SaveTree
  eq('file: a tie goes to the first stack on the board', suggestStack(tie, { url: 'https://site.example/3', title: 'x' })?.stackId, 'a')
  const targets = fileTargets(tree)
  eq('file: the AI answer is a stack from the list it was sent', [readPick({ ok: true, stack: 2 }, targets)?.stackId, readPick({ ok: true, stack: 2 }, targets)?.reason], ['k1', 'ai'])
  // 0.9.16: a file's address holds the user name and the folders, and the server refuses it anyway
  eq('file: only web pages are ever asked about', ['https://a.example/x', 'HTTP://a.example/', 'file:///C:/Users/me/tax.pdf', 'ftp://a.example/', 'chrome://version/', ''].map(canAskAi), [true, true, false, false, false, false])
  eq('file: no pick, out of range or not a number reads as none', [readPick({ stack: null }, targets), readPick({ stack: -1 }, targets), readPick({ stack: 5 }, targets), readPick({ stack: '1' }, targets), readPick(null, targets)], [null, null, null, null, null])
  const body = fileBody({ url: `https://a.example/${'x'.repeat(3000)}`, title: 't'.repeat(400) }, targets, { key: 'SB-1', activationId: 'a1' })
  eq('file: the request carries the page, the stack paths and the key, trimmed', [body.page.title.length, body.page.url.length, body.stacks.length, body.stacks[0], body.license.key], [300, 2000, 5, 'Work › Docs', 'SB-1'])

  eq('backup: one file a day, named by the day', [backupFileName('2026-11-03', 'k3x9'), BACKUP_KEEP], ['stackboard-2026-11-03-k3x9.json', 30])
  const days = Array.from({ length: 32 }, (_, i) => `stackboard-${`2026-10-${String(i + 1).padStart(2, '0')}`.replace('2026-10-32', '2026-11-01')}.json`)
  const names = [...days, 'notes.txt', 'stackboard-notes.json', 'stackboard-2026-1-1.json', 'Stackboard-2026-01-01.json']
  eq('backup: only our own files past the newest 30 go, oldest first out', backupsToPrune(names, 'k3x9'), ['stackboard-2026-10-02.json', 'stackboard-2026-10-01.json'])
  // 0.9.16: two computers saving to one cloud folder wrote over each other's file of the day.
  const mine = Array.from({ length: 31 }, (_, i) => backupFileName(`2026-12-${String(i + 1).padStart(2, '0')}`, 'k3x9'))
  const theirs = Array.from({ length: 31 }, (_, i) => backupFileName(`2026-12-${String(i + 1).padStart(2, '0')}`, 'b7qq'))
  eq("backup: another computer's files are its own to prune, and the old undated-by-computer ones age out", backupsToPrune([...theirs, ...mine, 'stackboard-2026-11-30.json'], 'k3x9'), ['stackboard-2026-12-01-k3x9.json', 'stackboard-2026-11-30.json'])
  eq('backup: the id kept for this computer, or none', [parseBackupId('k3x9'), parseBackupId('K3X9'), parseBackupId('../x'), parseBackupId(undefined)], ['k3x9', null, null, null])
  eq('backup: nothing goes while there are 30 or fewer', backupsToPrune(days.slice(0, 30)), [])
  eq('backup: the last backup line', [lastBackupText(null, '2026-11-03'), lastBackupText({ day: '2026-11-03' }, '2026-11-03'), lastBackupText({ day: '2026-11-02' }, '2026-11-03')], ['No backup yet', 'Last backup: today', 'Last backup: 2 Nov'])
}

// ---------- 0.8.0: Teams pack 2 ----------
{
  // T6: go links
  const cfg = parseManagedConfig({
    goLinks: { Jira: 'https://jira.example.com/', 'PTO Policy': 'https://hr.example.com/pto', 'go/wiki': 'https://wiki.example.com/', bad: 'javascript:alert(1)', '': 'https://x.example.com', 'has space!': 'https://y.example.com', jira: 'https://dupe.example.com' },
    spaces: [
      { name: 'Welcome', onboarding: true, stacks: [{ name: 'First week', links: [{ title: 'Laptop setup', url: 'https://it.example.com/setup' }] }] },
      { name: 'Tools', stacks: [{ name: 'Daily', links: [{ title: 'Jira board', url: 'https://jira.example.com/board' }, { title: 'Payroll', url: 'https://pay.example.com/' }] }] },
    ],
    brand: { name: '  Acme  ', accent: '#0F766E' },
    lock: { appearance: true, starterPacks: 1, importExport: 'yes' },
  })
  eq('go: names are tidied, bad ones and non-web addresses go, a name counts once', cfg.goLinks, [
    { name: 'jira', url: 'https://jira.example.com/' },
    { name: 'pto-policy', url: 'https://hr.example.com/pto' },
    { name: 'wiki', url: 'https://wiki.example.com/' },
  ])
  eq('go: only the { name: url } map counts, a list reads as none', parseGoLinks([{ name: 'HR', url: 'https://hr.example.com' }, { name: 'x', url: 'ftp://x' }]), [])
  eq('go: admin-console and JSON-string forms unwrap', parseGoLinks({ Value: JSON.stringify({ a: 'https://a.example.com' }) }), [{ name: 'a', url: 'https://a.example.com/' }])
  eq('go: names are capped at 40 characters', [cleanGoName('x'.repeat(40))?.length, cleanGoName('x'.repeat(41)), cleanGoName('-lead'), cleanGoName('hr/benefits')], [40, null, null, 'hr/benefits'])
  eq('go: up to 200 names', parseGoLinks(Object.fromEntries(Array.from({ length: 250 }, (_, i) => [`n${i}`, `https://e.example.com/${i}`]))).length, MANAGED_LIMITS.goLinks)

  const spaces = companySpaces(cfg)
  const own = [
    {
      id: '5',
      rawTitle: '⭐ Mine',
      name: 'Mine',
      emoji: '⭐',
      stacks: [
        {
          id: '6',
          title: 'S',
          parentSpaceId: '5',
          bookmarks: [
            { id: '7', title: 'Jira board', url: 'https://jira.example.com/board', parentStackId: '6' },
            { id: '8', title: 'Jira tips', url: 'https://blog.example.com/jira-tips', parentStackId: '6' },
            { id: '9', title: 'Bookmarklet', url: 'javascript:void(0)', parentStackId: '6' },
          ],
        },
      ],
    },
  ]
  const entries = goEntries(cfg.goLinks, [...own, ...spaces])
  eq('go: policy names, then company links, then the board, each address once', entries.map((e) => `${e.from}:${e.url}`), [
    'policy:https://jira.example.com/',
    'policy:https://hr.example.com/pto',
    'policy:https://wiki.example.com/',
    'company:https://it.example.com/setup',
    'company:https://jira.example.com/board',
    'company:https://pay.example.com/',
    'board:https://blog.example.com/jira-tips',
  ])
  eq('go: an exact name wins, then word starts, company before the board', rankGo('jira', entries).map((e) => e.url), ['https://jira.example.com/', 'https://jira.example.com/board', 'https://blog.example.com/jira-tips'])
  eq('go: a word start beats a match inside a word', rankGo('pay', entries)[0]?.url, 'https://pay.example.com/')
  eq('go: two words match two word starts', rankGo('lap set', entries)[0]?.url, 'https://it.example.com/setup')
  eq('go: a name prefix', rankGo('pto', entries)[0]?.url, 'https://hr.example.com/pto')
  eq('go: nothing typed lists the policy names', rankGo('  ', entries).map((e) => e.name), ['jira', 'pto-policy', 'wiki'])
  eq('go: no match, no suggestion', rankGo('zzz', entries), [])
  // Review batch 2, finding 6: a policy name that matches always comes first, and at the same
  // match strength a company link comes before the person's own.
  const ranked = [
    { name: null, title: 'Leave', url: 'https://board.example.com/leave', from: 'board' as const },
    { name: 'hr-leave-policy', title: 'hr-leave-policy', url: 'https://hr.example.com/leave', from: 'policy' as const },
    { name: null, title: 'Leave', url: 'https://company.example.com/leave', from: 'company' as const },
  ]
  eq('go: a matching policy name beats an exact board title', rankGo('leave', ranked)[0]?.url, 'https://hr.example.com/leave')
  eq('go: company before board at the same strength', rankGo('leave', ranked).map((e) => e.from), ['policy', 'company', 'board'])
  // Finding 2: no match goes to the person's default search engine, in the tab the omnibox asked for.
  eq('go: search dispositions', [searchDisposition('currentTab'), searchDisposition('newForegroundTab'), searchDisposition('newBackgroundTab')], ['CURRENT_TAB', 'NEW_TAB', 'NEW_TAB'])
  // Finding 8: the builder's explicit false (JSON false, DWORD 0) turns the ManagedBookmarks folder
  // off, so it feeds neither the company spaces nor go links.
  eq('teams: managed bookmarks off from JSON false or a registry 0', [parseManagedConfig({ showManagedBookmarks: false }).showManagedBookmarks, parseManagedConfig({ showManagedBookmarks: 0 }).showManagedBookmarks, parseManagedConfig({ showManagedBookmarks: { Value: false } }).showManagedBookmarks, parseManagedConfig({}).showManagedBookmarks], [false, false, false, true])
  eq('go: suggestions are XML-safe and carry the address', goSuggestions('ji', [{ name: null, title: 'R&D <wiki>', url: 'https://ji.example.com/a?b=1&c=2', from: 'board' }]), [
    { content: 'https://ji.example.com/a?b=1&c=2', description: 'R&amp;D &lt;wiki&gt; <dim>Your board</dim> <url>ji.example.com</url>' },
  ])
  eq('go: the typed part is marked', goDescription({ name: 'jira', title: 'jira', url: 'https://jira.example.com/', from: 'policy' }, 'JI'), 'go/<match>ji</match>ra <dim>From your company</dim> <url>jira.example.com</url>')
  eq('go: xml escaping', escapeXml(`a&b<c>"d'`), 'a&amp;b&lt;c&gt;&quot;d&apos;')
  eq('go: only full web addresses open as typed', [looksLikeUrl('https://a.example.com/x'), looksLikeUrl('javascript:alert(1)'), looksLikeUrl('jira board'), looksLikeUrl('http://')], [true, false, false, false])
  eq('go: the board search hash round-trips', [readSearchHash(searchHash(' q4 plan ')), readSearchHash('#other'), readSearchHash('#search=%E0%A4%A')], ['q4 plan', null, null])

  // T7: onboarding space
  eq('onboarding: the flag comes through on the space', spaces.map((s) => !!s.onboarding), [true, false])
  const DAY = 86_400_000
  const now = Date.UTC(2026, 10, 3)
  eq('onboarding: on for 30 days from first sight', [onboardingActive(null, now), onboardingActive(now - 29 * DAY, now), onboardingActive(now - 30 * DAY, now), onboardingActive(now + DAY, now)], [true, true, false, true])
  const mbSpace = { id: 'co:mb:1', rawTitle: '🏢 Managed', name: 'Managed', emoji: '🏢', company: true, stacks: [] }
  const ordered = [
    ...companySpaces(
      parseManagedConfig({
        spaces: [
          { name: 'A', stacks: [{ name: 's', links: [{ title: 't', url: 'https://a.example.com' }] }] },
          { name: 'Start', onboarding: true, stacks: [{ name: 's', links: [{ title: 't', url: 'https://b.example.com' }] }] },
        ],
      }),
    ),
    mbSpace,
  ]
  eq('onboarding: leads with a badge while on', arrangeOnboarding(ordered, true).map((s) => `${s.name}:${!!s.startHere}`), ['Start:true', 'A:false', 'Managed:false'])
  eq('onboarding: then follows the other company spaces, badge gone', arrangeOnboarding(ordered, false).map((s) => `${s.name}:${!!s.startHere}`), ['A:false', 'Managed:false', 'Start:false'])
  eq('onboarding: with no onboarding space the order is untouched', arrangeOnboarding(ordered.slice(0, 1), true), ordered.slice(0, 1))
  eq('onboarding: 30 days', ONBOARDING_MS, 30 * DAY)

  // T8: brand and locks
  eq('brand: name tidied, accent lowercased', cfg.brand, { name: 'Acme', accent: '#0f766e' })
  eq('brand: only #rrggbb accents', [parseBrand({ accent: 'red' }), parseBrand({ accent: '#abc' }), parseBrand({ name: 'X', accent: '#12345g' })], [null, null, { name: 'X', accent: null }])
  eq('locks: true (or the registry 1) locks, anything else does not', cfg.lock, { appearance: true, starterPacks: true, importExport: false, pro: false, ai: false, rating: false })
  eq('locks: none by default', parseLocks(undefined), { appearance: false, starterPacks: false, importExport: false, pro: false, ai: false, rating: false })
  eq('teams pack 2: a policy that only sets locks or go links still applies', [isEmptyConfig(parseManagedConfig({ lock: { appearance: true } })), isEmptyConfig(parseManagedConfig({ goLinks: { a: 'https://a.example.com' } })), anyLock(parseLocks({ importExport: true }))], [false, false, true])
  eq('brand: the company accent shows without Pro and wins over a personal one', [lookMirror(DEFAULT_LOOKS, false, '#0f766e').accent, lookMirror(parseLooks({ accent: '#dc2626' }), true, '#0f766e').accent, lookMirror(parseLooks({ accent: '#dc2626' }), true, null).accent], ['#0f766e', '#0f766e', '#dc2626'])
  eq('brand: the boot copy carries the company accent', [
    policyAccentFromMirror(JSON.stringify(bootMirror(DEFAULT_APPEARANCE, DEFAULT_LOOKS, false, '#0f766e'))),
    policyAccentFromMirror(JSON.stringify(bootMirror(DEFAULT_APPEARANCE))),
    bootMirror(DEFAULT_APPEARANCE, DEFAULT_LOOKS, false, '#0f766e').look.accent,
  ], ['#0f766e', null, '#0f766e'])
}

// ---------- 0.9.0: what Pro did, the trial-end recap and the auto-archive line ----------
import { STATS_KEY, addStat, readStats, statsLine } from '../src/lib/statsPlan'
import { MOMENT_SHOWS, TRIAL_CARD_SHOWS, TRIAL_ENDED_WINDOW_MS, claimable, daysUntil, momentLine, pickTrialCard, trialCardTitle, trialEndsAt } from '../src/lib/nudgePlan'
{
  const D = 24 * 60 * 60 * 1000
  const zero = readStats(undefined)
  eq('pro stats: kept under proStats, nothing at first', [STATS_KEY, zero], ['proStats', { archived: 0, snapshots: 0, todosDone: 0, cleaned: 0, tidied: 0 }])
  eq('pro stats: anything unreadable counts as zero', readStats({ archived: -3, snapshots: 'x', todosDone: 2.7, cleaned: Infinity, tidied: 4, extra: 9 }), { archived: 0, snapshots: 0, todosDone: 2, cleaned: 0, tidied: 4 })
  eq('pro stats: adding counts whole positive numbers only', [addStat(zero, 'archived', 214).archived, addStat(zero, 'snapshots').snapshots, addStat(zero, 'tidied', -2).tidied, addStat(zero, 'cleaned', 2.9).cleaned], [214, 1, 0, 2])
  eq('pro stats: nothing to say when Pro did nothing', statsLine(zero), null)
  eq('pro stats: the recap sentence', statsLine({ ...zero, archived: 214, snapshots: 12, todosDone: 9 }), 'Pro archived 214 tabs, kept 12 snapshots and checked off 9 to-dos.')
  eq('pro stats: one of each reads in the singular', statsLine({ archived: 1, snapshots: 1, todosDone: 1, cleaned: 1, tidied: 1 }), 'Pro archived 1 tab, kept 1 snapshot, checked off 1 to-do, cleaned up 1 link and tidied 1 space.')
  eq('pro stats: a single count', statsLine({ ...zero, cleaned: 23 }), 'Pro cleaned up 23 links.')

  const now = new Date(2026, 10, 3, 9, 0).getTime()
  const base = { trialStartedAt: now - 13 * D, now, endingShows: 0, endedShows: 0, checkoutPending: false }
  eq('trial recap: the last two days bring the ending card', [
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 2 } }),
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 1 } }),
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 3 } }),
  ], ['ending', 'ending', null])
  eq('trial recap: two tabs, then retired; answered stays away', [
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 2 }, endingShows: 1 }),
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 2 }, endingShows: TRIAL_CARD_SHOWS }),
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 2 }, endingShows: -1 }),
  ], ['ending', null, null])
  eq('trial recap: not while a checkout this computer opened is pending, never for a key', [
    pickTrialCard({ ...base, state: { kind: 'trial', daysLeft: 2 }, checkoutPending: true }),
    pickTrialCard({ ...base, state: { kind: 'pro' } }),
    pickTrialCard({ ...base, state: { kind: 'paused', reason: 'ended' } }),
    pickTrialCard({ ...base, trialStartedAt: null, state: { kind: 'free', trialUsed: false } }),
  ], [null, null, null, null])
  const start = now - 15 * D
  const ended = { ...base, trialStartedAt: start, state: { kind: 'free', trialUsed: true } as const }
  eq('trial recap: the ended card in the week after the end, two tabs at most', [
    pickTrialCard({ ...ended, now: trialEndsAt(start) + D }),
    pickTrialCard({ ...ended, now: trialEndsAt(start) + TRIAL_ENDED_WINDOW_MS + 1 }),
    pickTrialCard({ ...ended, now: trialEndsAt(start) + D, endedShows: TRIAL_CARD_SHOWS }),
  ], ['ended', null, null])
  const endAt = (y: number, mo: number, d: number, h: number) => new Date(y, mo, d, h, 0).getTime() - 14 * D
  eq('trial recap: today, tomorrow, in 2 days on the local calendar', [
    trialCardTitle('ending', endAt(2026, 10, 3, 18), now),
    trialCardTitle('ending', endAt(2026, 10, 4, 8), now),
    trialCardTitle('ending', endAt(2026, 10, 5, 8), now),
    trialCardTitle('ended', endAt(2026, 10, 2, 8), now),
  ], ['Your Pro trial ends today', 'Your Pro trial ends tomorrow', 'Your Pro trial ends in 2 days', 'Your Pro trial has ended'])
  eq('trial recap: calendar days, not hours', [daysUntil(new Date(2026, 10, 4, 0, 30).getTime(), new Date(2026, 10, 3, 23, 45).getTime()), daysUntil(now, now)], [1, 0])

  const free = { kind: 'free', trialUsed: false } as const
  const used = { kind: 'free', trialUsed: true } as const
  const say = (l: ReturnType<typeof momentLine>) => (l ? `${l.text} ${l.link}` : null)
  eq('auto-archive line: free users before and after their trial', [say(momentLine({ state: free, shown: 0 })), say(momentLine({ state: used, shown: 2 }))], [
    'Auto-archive can do this while you work: idle tabs save themselves. Try Pro free for 14 days.',
    "Auto-archive does this while you work. It's part of Pro.",
  ])
  eq('auto-archive line: three times at most, never for Pro, the trial or a key with a problem', [
    momentLine({ state: free, shown: MOMENT_SHOWS }),
    momentLine({ state: { kind: 'pro' }, shown: 0 }),
    momentLine({ state: { kind: 'trial', daysLeft: 5 }, shown: 0 }),
    momentLine({ state: { kind: 'paused', reason: 'offline' }, shown: 0 }),
  ], [null, null, null, null])
  eq('corner: one card at a time, and the holder may claim again', [claimable(null, 'moment'), claimable('whatsNew', 'trialEnd'), claimable('trialEnd', 'trialEnd')], [true, false, true])
}

// ---------- 0.8.0: nested folders ----------
import {
  OPEN_FOLDERS_MAX,
  allLinks,
  backupSpaces,
  backupStack,
  contentsLabel,
  hiddenLinks,
  hiddenLists,
  leftOutNote,
  holderOf,
  locate,
  mapTree,
  moveIndex,
  parseOpenFolders,
  placesIn,
  setFolderOpen,
  walkFolders,
  writeBackupStack,
  type CreateApi,
  type TreeNode,
} from '../src/lib/folderPlan'
import { searchTree } from '../src/lib/search'
import { boardLinks } from '../src/lib/cleanupPlan'
import { flattenNote, flattenedFolders } from '../src/lib/tidyPlan'
import { liveTodoIds } from '../src/lib/folderPlan'
import { carriesFolderLinks } from '../src/lib/sharePlan'
{
  // A Chrome subtree with the children out of order (Chrome returns them in index order, but
  // nothing promises it). The mapping, walks and search follow tokyo51's nested-stacks tests.
  const T0 = Date.UTC(2026, 9, 1)
  const ln = (id: string, index: number, title: string, url: string): TreeNode => ({ id, index, title, url, dateAdded: T0 + index * 60_000 })
  const fd = (id: string, index: number, title: string, children: TreeNode[]): TreeNode => ({ id, index, title, children })
  const MARK = 'https://getstackboard.com/todo#'
  const root = fd('r', 0, 'Stackboard', [
    fd('sp2', 1, '🏠 Home', [fd('chores', 0, 'Chores', [ln('rota', 0, 'Rota', 'https://rota.example/')])]),
    fd('sp1', 0, '🧪 Work', [
      ln('stray', 0, 'Straight in a space', 'https://stray.example/'),
      fd('japan', 2, 'Japan', [
        fd('food', 3, 'Food', [
          ln('ramen', 1, 'Ramen guide', 'https://ramen.example/'),
          fd('kyoto', 2, 'Kyoto', [ln('nishiki', 0, 'Nishiki Market', 'https://nishiki.example/'), ln('mk2', 1, 'Stackboard to-do list', `${MARK}zzzzzzzzzzzzzzzz`)]),
          ln('sushi', 0, 'Sushi map', 'https://sushi.example/'),
        ]),
        ln('jr', 0, 'JR Pass', 'https://jrpass.example/'),
        fd('empty', 2, 'Empty', []),
        ln('untitled', 1, '', 'https://untitled.example/'),
        ln('late', 4, 'Late link', 'https://late.example/'),
      ]),
      fd('list', 1, 'This week', [ln('mk', 0, 'Stackboard to-do list', `${MARK}abcdefghijklmnop`), fd('inner', 1, 'Inner', [])]),
    ]),
  ])
  const tree = mapTree(root)
  const work = tree.spaces[0]
  const japan = work.stacks[1]
  const food = japan.folders![1]
  eq('nested readTree: spaces and stacks in index order, a link straight in a space left out', [tree.rootId, work.name, work.stacks.map((s) => s.title)], ['r', 'Work', ['This week', 'Japan']])
  eq('nested readTree: a stack keeps its own links in order, folders out of the list', japan.bookmarks.map((b) => b.title), ['JR Pass', 'https://untitled.example/', 'Late link'])
  eq("nested readTree: each link carries Chrome's index, folders counted", japan.bookmarks.map((b) => b.index), [0, 1, 4])
  eq('nested readTree: folders inside a stack, in order, empty ones too', japan.folders?.map((f) => [f.title, f.parentId, f.bookmarks.length, f.folders.length]), [['Empty', 'japan', 0, 0], ['Food', 'japan', 2, 1]])
  eq('nested readTree: a folder has its links, pointing at the folder', food.bookmarks.map((b) => [b.title, b.parentStackId]), [['Sushi map', 'food'], ['Ramen guide', 'food']])
  eq('nested readTree: folders nest to any depth; a to-do marker in one is not a link', food.folders.map((f) => [f.title, f.parentId, f.bookmarks.map((b) => b.title)]), [['Kyoto', 'food', ['Nishiki Market']]])
  eq('nested readTree: a stack with no folders has no folders key', 'folders' in tree.spaces[1].stacks[0], false)
  eq('nested readTree: a to-do stack stays a checklist, folders in it unshown', [work.stacks[0].todo?.id, work.stacks[0].bookmarks.length, 'folders' in work.stacks[0]], ['abcdefghijklmnop', 0, false])
  eq('nested readTree: links saved a minute apart are not a batch', food.bookmarks.map((b) => b.batch), [false, false])

  // Walks: counts, open-all, search and the drop targets all go through these.
  eq('nested: every link in a stack, its own first, then each folder depth first', allLinks(japan).map((b) => b.id), ['jr', 'untitled', 'late', 'sushi', 'ramen', 'nishiki'])
  eq('nested: every folder below a stack', walkFolders(japan).map((f) => f.title), ['Empty', 'Food', 'Kyoto'])
  eq('nested: a space walked in board order', placesIn(work).map((p) => [p.container.id, p.path.map((f) => f.id)]), [['list', []], ['japan', []], ['empty', ['empty']], ['food', ['food']], ['kyoto', ['food', 'kyoto']]])
  eq('nested: locate a deep folder with its path', (() => { const p = locate(tree, 'kyoto'); return [p?.space.name, p?.stack.title, p?.path.map((f) => f.title)] })(), ['Work', 'Japan', ['Food', 'Kyoto']])
  eq('nested: locate a stack, and nothing for unknown ids', [locate(tree, 'japan')?.path, locate(tree, 'nope'), locate(null, 'japan')], [[], null, null])
  eq('nested: the holder of a link, at any depth', [holderOf(tree, 'nishiki')?.container.id, holderOf(tree, 'jr')?.container.id, holderOf(tree, 'stray')], ['kyoto', 'japan', null])
  eq('nested: what a delete takes with it', [contentsLabel(japan), contentsLabel(food), contentsLabel(tree.spaces[1].stacks[0])], ['3 folders, 6 links, 1 to-do list', '1 folder, 3 links, 1 to-do list', '1 link'])

  // Chrome's move index counts folders: Japan is [JR 0, untitled 1, Empty 2, Food 3, Late 4].
  const [jr, untitled, late] = japan.bookmarks
  eq('nested move: down past a folder in the same stack passes one more', moveIndex(jr, 0, late, 2, true), 5)
  eq('nested move: up in the same stack lands on the index', moveIndex(late, 2, jr, 0, true), 0)
  eq('nested move: into another folder takes its index as it is', moveIndex(jr, 0, food.bookmarks[1], 1, false), 1)
  eq('nested move: list positions when there is no index (demo data)', moveIndex({}, 0, {}, 2, true), 3)
  eq('nested move: untitled down onto Late', moveIndex(untitled, 1, late, 2, true), 5)

  // 0.8.0 review: stacks and spaces carry Chrome's own index, so a loose link sitting straight in
  // a space folder (or the Stackboard folder) can't shift a drop by one.
  {
    const looseRoot: TreeNode = {
      id: 'r', title: 'Stackboard', children: [
        { id: 'sp1', title: '💼 Work', index: 0, children: [
          { id: 'a', title: 'A', index: 0, children: [] },
          { id: 'loose', title: 'Loose link', url: 'https://loose.example/', index: 1 },
          { id: 'b', title: 'B', index: 2, children: [] },
          { id: 'c', title: 'C', index: 3, children: [] },
        ] },
        { id: 'rootLink', title: 'Root link', url: 'https://root.example/', index: 1 },
        { id: 'sp2', title: '📚 Read', index: 2, children: [] },
      ],
    }
    const lt = mapTree(looseRoot)
    const [A, B, C] = lt.spaces[0].stacks
    eq('reorder: stacks and spaces keep Chrome indexes', [A.index, B.index, C.index, lt.spaces[0].index, lt.spaces[1].index], [0, 2, 3, 0, 2])
    eq('reorder: A dropped on C lands after C, past the loose link', moveIndex(A, 0, C, 2, true), 4)
    eq('reorder: C dropped on B lands at B', moveIndex(C, 2, B, 1, true), 2)
    eq('reorder: the first space dropped on the second passes the loose root link', moveIndex(lt.spaces[0], 0, lt.spaces[1], 1, true), 3)
  }

  // 0.9.16: what the board doesn't show is still counted before a delete, and still goes into a backup.
  {
    const looseSpace = fd('lsp', 0, '📖 Reading', [
      ln('l0', 0, 'Article 0', 'https://read.example/0'),
      ln('l1', 1, 'Article 1', 'https://read.example/1'),
      fd('td', 2, 'This week', [ln('tm', 0, 'Stackboard to-do list', `${MARK}aaaaaaaaaaaaaaaa`), ln('tk', 1, 'Kept with the list', 'https://kept.example/'), fd('tf', 2, 'Papers', [ln('tp', 0, 'Paper', 'https://paper.example/')])]),
      fd('docs', 3, 'Docs', [ln('d0', 0, 'Doc', 'https://doc.example/'), fd('nl', 1, 'Nested list', [ln('nm', 0, 'Stackboard to-do list', `${MARK}bbbbbbbbbbbbbbbb`)])]),
    ])
    const ht = mapTree(fd('hr', 0, 'Stackboard', [looseSpace, ln('rl', 1, 'Root link', 'https://root.example/'), fd('tidy', 2, '🏠 Home', [fd('hs', 0, 'Links', [ln('hl', 0, 'Home', 'https://home.example/')])])]))
    eq('hidden: a space knows how many of its links the board leaves out', ht.spaces.map(hiddenLinks), [4, 0])
    eq('hidden: the board itself is as before', [ht.spaces[0].stacks.map((s) => [s.title, s.bookmarks.length, (s.folders ?? []).length]), 'hidden' in ht.spaces[1]], [[['This week', 0, 0], ['Docs', 1, 1]], false])
    const items = new Map([['aaaaaaaaaaaaaaaa', [{ text: 'Pay rent', done: false }]], ['bbbbbbbbbbbbbbbb', [{ text: 'Call mum', done: true }]]])
    const bs = backupSpaces(ht, items)
    eq('backup: links outside a stack, a list\'s own links and a list inside a stack all go in', bs, [
      { emoji: '📖', name: 'Reading', stacks: [
        { name: 'This week', bookmarks: [{ title: 'Kept with the list', url: 'https://kept.example/' }], folders: [{ name: 'Papers', bookmarks: [{ title: 'Paper', url: 'https://paper.example/' }] }], todo: [{ text: 'Pay rent', done: false }] },
        { name: 'Docs', bookmarks: [{ title: 'Doc', url: 'https://doc.example/' }], folders: [{ name: 'Nested list', bookmarks: [], todo: [{ text: 'Call mum', done: true }] }] },
        { name: 'Links outside a stack', bookmarks: [{ title: 'Article 0', url: 'https://read.example/0' }, { title: 'Article 1', url: 'https://read.example/1' }] },
      ] },
      { emoji: '🏠', name: 'Home', stacks: [{ name: 'Links', bookmarks: [{ title: 'Home', url: 'https://home.example/' }] }] },
      { emoji: '🔖', name: 'Links outside a space', stacks: [{ name: 'Links', bookmarks: [{ title: 'Root link', url: 'https://root.example/' }] }] },
    ])
    eq('backup: the counts take them in', countBackup({ version: 1, exportedAt: '', spaces: bs }), { spaces: 3, stacks: 5, links: 7, lists: 2, items: 2 })
    // Links and lists put anywhere at all, 300 boards of them: a backup holds every one, and the counts
    // before a delete miss none (R1A-1: a list's folder moved up beside the spaces was in no backup).
    {
      let seed = 20261223
      const roll = (n: number) => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) % 65536 % n
      let made = 0
      const grow = (depth: number): TreeNode[] =>
        Array.from({ length: roll(depth === 0 ? 6 : 5) }, (_, i) => {
          const id = `r${made++}`
          const kind = roll(10)
          if (kind < 3) return ln(id, i, 'Stackboard to-do list', MARK + id.padStart(16, '0'))
          if (kind < 6 || depth > 4) return ln(id, i, id, `https://${id}.example/`)
          return fd(id, i, id, grow(depth + 1))
        })
      const under = (n: TreeNode, want: (url: string) => boolean): string[] => (n.children ?? []).flatMap((c) => (c.url ? (want(c.url) ? [c.url] : []) : under(c, want)))
      const isList = (u: string) => u.startsWith(MARK)
      const lost: string[] = []
      for (let run = 0; run < 300; run++) {
        const root = fd('root', 0, 'Stackboard', grow(0))
        const t = mapTree(root)
        const text = JSON.stringify(backupSpaces(t, new Map(t.todoIds!.map((id) => [id, [{ text: `item of ${id}`, done: false }]]))))
        for (const u of under(root, () => true)) if (!text.includes(isList(u) ? `"item of ${u.slice(MARK.length)}"` : `"${u}"`)) lost.push(`${run}: ${u}`)
        for (const s of t.spaces) {
          const node = root.children!.find((c) => c.id === s.id)!
          const links = s.stacks.reduce((n, st) => n + allLinks(st).length, 0) + hiddenLinks(s)
          const lists = s.stacks.filter((st) => st.todo).length + hiddenLists(s)
          if (links !== under(node, (u) => !isList(u)).length) lost.push(`${run}: links of ${s.id}`)
          if (lists !== under(node, isList).length) lost.push(`${run}: lists of ${s.id}`)
        }
      }
      eq('backup and delete counts: nothing is missed, wherever a link or a list sits', lost.slice(0, 5), [])
    }
    eq('restore: it says what was left out, or nothing', [leftOutNote({ links: 0, lists: 0 }), leftOutNote({ links: 1, lists: 0 }), leftOutNote({ links: 3, lists: 2 })], [
      '',
      "Left out: 1 link your browser wouldn't save.",
      "Left out: 3 links your browser wouldn't save, and the items of 2 to-do lists that didn't fit in its sync storage.",
    ])
  }

  // Fold state: one list per device, newest last, capped.
  eq('folds: parse keeps strings only', [parseOpenFolders('["a",1,"b"]'), parseOpenFolders('nope'), parseOpenFolders(null)], [['a', 'b'], [], []])
  eq('folds: opening moves a folder to the end, folding drops it', [setFolderOpen(['a', 'b'], 'a', true), setFolderOpen(['a', 'b'], 'a', false), setFolderOpen([], 'c', false)], [['b', 'a'], ['b'], []])
  eq('folds: the list is capped, oldest out', (() => { const l = setFolderOpen(Array.from({ length: OPEN_FOLDERS_MAX }, (_, i) => `f${i}`), 'new', true); return [l.length, l[0], l.at(-1)] })(), [OPEN_FOLDERS_MAX, 'f1', 'new'])

  // Search reaches into folders and says where a hit sits.
  const nishiki = searchTree(tree, 'nishiki')
  eq('nested search: finds a link two levels down, with its folders', nishiki.map((g) => [g.stack.title, g.path.map((f) => f.title), g.hits.map((h) => h.title)]), [['Japan', ['Food', 'Kyoto'], ['Nishiki Market']]])
  eq('nested search: a folder name matches the links below it', searchTree(tree, 'food').flatMap((g) => g.hits.map((h) => h.title)), ['Sushi map', 'Ramen guide', 'Nishiki Market'])
  eq('nested search: a stack name still matches its folders too', searchTree(tree, 'japan').flatMap((g) => g.hits.map((h) => h.id)).sort(), ['jr', 'late', 'nishiki', 'ramen', 'sushi', 'untitled'])
  eq('nested search: Enter opens the best hit, wherever it sits', searchTree(tree, 'ramen')[0]?.hits[0]?.title, 'Ramen guide')

  // An in-memory chrome.bookmarks: create (at an index or last), getChildren, move with Chrome's
  // same-folder rule, remove (empty folders only), and a subtree read back as TreeNodes.
  type Mem = { id: string; title: string; url?: string; parent?: string; kids?: string[] }
  const mem = new Map<string, Mem>()
  let seq = 0
  const put = (id: string, title: string, parent: string | undefined, url?: string) => {
    mem.set(id, { id, title, url, parent, kids: url ? undefined : [] })
    if (parent) mem.get(parent)!.kids!.push(id)
    return id
  }
  let gets = 0
  const api = {
    get: async (id: string) => {
      gets++
      const n = mem.get(id)
      if (!n) throw new Error("Can't find bookmark for id.")
      return [{ id, parentId: n.parent }]
    },
    getChildren: async (id: string) => (mem.get(id)!.kids ?? []).map((k) => ({ id: k, title: mem.get(k)!.title, url: mem.get(k)!.url })),
    create: async ({ parentId, index, title, url }: { parentId: string; index?: number; title: string; url?: string }) => {
      if (url !== undefined && !/^https?:/.test(url)) throw new Error('Invalid URL')
      const id = `m${++seq}`
      put(id, title, undefined, url)
      const kids = mem.get(parentId)!.kids!
      kids.splice(index ?? kids.length, 0, id)
      mem.get(id)!.parent = parentId
      return { id }
    },
    move: async (id: string, { parentId, index }: { parentId: string; index?: number }) => {
      const n = mem.get(id)!
      const from = mem.get(n.parent!)!.kids!
      const old = from.indexOf(id)
      from.splice(old, 1)
      const to = mem.get(parentId)!.kids!
      let at = index ?? to.length
      if (parentId === n.parent && index !== undefined && index > old) at -= 1
      if (at > to.length) throw new Error('index out of range')
      to.splice(at, 0, id)
      n.parent = parentId
    },
    update: async (id: string, { title }: { title?: string }) => {
      if (title !== undefined) mem.get(id)!.title = title
    },
    remove: async (id: string) => {
      const n = mem.get(id)!
      if (n.kids?.length) throw new Error("Can't remove non-empty folder")
      const kids = mem.get(n.parent!)!.kids!
      kids.splice(kids.indexOf(id), 1)
      mem.delete(id)
    },
  }
  const sub = (id: string): TreeNode => {
    const n = mem.get(id)!
    const index = n.parent ? mem.get(n.parent)!.kids!.indexOf(id) : 0
    return n.kids ? { id, title: n.title, index, children: n.kids.map(sub) } : { id, title: n.title, url: n.url, index }
  }
  // Titles and addresses only: what a backup can carry.
  const shapeOf = (c: { title: string; bookmarks: { title: string; url: string }[]; folders?: { title: string; bookmarks: { title: string; url: string }[]; folders: unknown[] }[] }): unknown => ({
    [c.title]: [...c.bookmarks.map((b) => `${b.title}=${b.url}`), ...(c.folders ?? []).map((f) => shapeOf(f as never))],
  })

  // Backup round trip: board -> backup JSON -> a new board, nesting intact.
  const backup: BookmarkBackup = {
    version: 1,
    exportedAt: '2026-11-03T00:00:00.000Z',
    spaces: tree.spaces.map((s) => ({ emoji: s.emoji, name: s.name, stacks: s.stacks.filter((st) => !st.todo).map(backupStack) })),
  }
  eq('nested backup: a stack keeps its folders, nested', backup.spaces[0].stacks[0].folders?.map((f) => [f.name, f.bookmarks.length, f.folders?.map((g) => g.name)]), [['Empty', 0, undefined], ['Food', 2, ['Kyoto']]])
  eq('nested backup: a stack without folders has no folders key (older versions read it as before)', 'folders' in backup.spaces[1].stacks[0], false)
  const file = JSON.parse(JSON.stringify(backup)) as BookmarkBackup
  const newRoot = put('R', 'Stackboard', undefined)
  for (const space of file.spaces) {
    const sp = await api.create({ parentId: newRoot, title: `${space.emoji} ${space.name}` })
    for (const st of space.stacks) await writeBackupStack(api as CreateApi, sp.id, st)
  }
  const again = mapTree(sub(newRoot))
  eq('nested backup: round trip keeps every folder and link in place', again.spaces[0].stacks.map(shapeOf), [shapeOf(japan)])
  eq('nested backup: links inside folders keep their order', allLinks(again.spaces[0].stacks[0]).map((b) => b.title), allLinks(japan).map((b) => b.title))
  eq('nested backup: snapshot counts take in links in folders', [countSpace(backup.spaces[0]), countBackup(backup).links], [{ stacks: 1, links: 6, lists: 0, items: 0 }, 7])

  // Older backups (no folders) and hand-edited ones still import.
  const old = put('O', 'Old', undefined)
  const oldId = await writeBackupStack(api as CreateApi, old, { name: 'Docs', bookmarks: [{ title: 'A', url: 'https://a.example/' }] })
  eq('nested backup: an older backup imports its links only', shapeOf(mapTree({ id: 'x', title: 'x', children: [sub(old)] }).spaces[0].stacks[0]), { Docs: ['A=https://a.example/'] })
  const odd = { name: 'Odd', bookmarks: [{ title: 'B', url: 'https://b.example/' }], folders: [null, { name: 'Ok', bookmarks: [{ title: 'No url' }, { url: 'https://c.example/' }], folders: 'nope' }] }
  await writeBackupStack(api as CreateApi, old, odd as never)
  eq('nested backup: malformed folders and links are passed over', shapeOf(mapTree({ id: 'x', title: 'x', children: [sub(old)] }).spaces[0].stacks[1]), { Odd: ['B=https://b.example/', { Ok: ['https://c.example/=https://c.example/'] }] })
  const bad = { name: 'Bad', bookmarks: [], folders: [{ name: 'F', bookmarks: [{ title: 'Script', url: 'javascript:void(0)' }, { title: 'D', url: 'https://d.example/' }] }] }
  const threw = await writeBackupStack(api as CreateApi, old, bad).then(() => false, () => true)
  const wroteTodo: unknown[] = []
  await writeBackupStack(api as CreateApi, old, { name: 'Lists', bookmarks: [{ title: 'K', url: 'https://k.example/' }], todo: [{ text: 'a', done: false }], folders: [{ name: 'In', bookmarks: [], todo: [{ text: 'b', done: true }] }] }, undefined, async (folderId, todo) => { wroteTodo.push([mem.get(folderId)!.title, todo]) })
  eq('nested backup: a list, its own links, and a list inside a stack come back', [wroteTodo, mem.get(mem.get(old)!.kids!.at(-1)!)!.kids!.map((k) => mem.get(k)!.title)], [[['Lists', [{ text: 'a', done: false }]], ['In', [{ text: 'b', done: true }]]], ['K', 'In']])
  const skipped: string[] = []
  await writeBackupStack(api as CreateApi, old, { ...bad, name: 'Bad 2' }, (url) => skipped.push(url))
  eq('nested backup: a refused link stops an import, a snapshot restore skips it', [threw, skipped, mem.get(mem.get(old)!.kids!.at(-1)!)!.title], [true, ['javascript:void(0)'], 'Bad 2'])
  eq('nested backup: written ids come back', typeof oldId, 'string')

  // Clean-up scans see links in folders, with the folder path, and skip to-do markers.
  const links = boardLinks(root)
  eq('nested clean-up: every link on the board, folders included, markers skipped', links.map((l) => l.id), ['jr', 'untitled', 'late', 'sushi', 'ramen', 'nishiki', 'rota'])
  eq('nested clean-up: a link in a folder says where it is', locationLabel(links.find((l) => l.id === 'nishiki')!), '🧪 Work › Japan › Food › Kyoto')
  eq('nested clean-up: its parent is the folder, its index Chrome\'s', [links.find((l) => l.id === 'ramen')?.parentId, links.find((l) => l.id === 'ramen')?.index], ['food', 1])
  eq('nested clean-up: a copy inside a folder is a duplicate', findDuplicates([...links, { ...links[5], id: 'copy', parentId: 'japan', stackTitle: 'Japan' }]).map((g) => g.links.map((l) => l.id)), [['nishiki', 'copy']])

  // AI tidy: links in folders go to the AI too; Apply empties and removes those folders, Undo puts them back.
  const tSpace = put('TS', 'Tidy', undefined)
  const tA = put('TA', 'A', tSpace)
  put('a1', 'a1', tA, 'https://a1.example/')
  const tF = put('TF', 'Folder', tA)
  put('f1', 'f1', tF, 'https://f1.example/')
  const tG = put('TG', 'Deeper', tF)
  put('g1', 'g1', tG, 'https://g1.example/')
  put('TE', 'Kept empty', tA)
  put('a2', 'a2', tA, 'https://a2.example/')
  const tB = put('TB', 'B', tSpace)
  put('b1', 'b1', tB, 'https://b1.example/')
  const tidySpace = mapTree({ id: 'x', title: 'x', children: [sub(tSpace)] }).spaces[0]
  const tInput = tidyInput(tidySpace)
  eq('nested tidy: links in folders are sent too, after the stack\'s own', [tInput.ids, tInput.stacks.map((s) => `${s.id}:${s.ids.length}`)], [['a1', 'a2', 'f1', 'g1', 'b1'], ['TA:4', 'TB:1']])
  const tShape = (id: string): unknown => {
    const n = mem.get(id)!
    return n.kids ? { [n.title]: n.kids.map(tShape) } : n.title
  }
  const tBefore = JSON.stringify(tShape(tSpace))
  const tPlan = markSame([{ name: 'Mixed', links: [0, 2, 4] }, { name: 'Rest', links: [1, 3] }], tInput)
  const tRec = await runApply(api as unknown as BookmarksApi, tSpace, tPlan, tInput)
  eq('nested tidy apply: links leave their folders; a stack left with only empty folders goes, folders and all', tShape(tSpace), {
    Tidy: [{ Mixed: ['a1', 'f1', 'b1'] }, { Rest: ['a2', 'g1'] }],
  })
  eq('nested tidy apply: innermost first, the folder that was empty before too, and the record says so', tRec.removed, ['TG', 'TF', 'TE', 'TA', 'TB'])
  await runUndo(api as unknown as BookmarksApi, tRec)
  eq('nested tidy undo: stacks, folders and links are back exactly', JSON.stringify(tShape(tSpace)), tBefore)
  const tSame = markSame([{ name: 'A', links: [0, 1, 2, 3] }, { name: 'B', links: [4] }], tidyInput(mapTree({ id: 'x', title: 'x', children: [sub(tSpace)] }).spaces[0]))
  eq('nested tidy: a stack the plan keeps whole keeps its folders', tSame.map((p) => !!p.sameAs), [true, true])

  // Merged with main (3 Nov): Tidy flattens folders and the preview says how many; Apply looks for
  // each link where it was right before moving it; share and go links take in links in folders.
  const tNow = () => tidyInput(mapTree({ id: 'x', title: 'x', children: [sub(tSpace)] }).spaces[0])
  const tInput2 = tNow()
  eq('nested tidy: each stack counts the folders in it that hold links', [tInput.stacks.map((s) => s.folders), tInput2.stacks.map((s) => s.folders)], [[2, 0], [2, 0]])
  eq('nested tidy: folders a plan flattens, none in a stack it keeps whole', [flattenedFolders(tPlan, tInput), flattenedFolders(markSame([{ name: 'A', links: [0, 1, 2, 3] }, { name: 'B', links: [4] }], tInput2), tInput2)], [2, 0])
  eq('nested tidy: the preview line', [flattenNote(0), flattenNote(1), flattenNote(3)], [
    null,
    '1 folder inside a stack gets flattened into the new stacks; Undo puts it back.',
    '3 folders inside stacks get flattened into the new stacks; Undo puts them back.',
  ])
  const outside = put('OUT', 'Outside', undefined)
  const deepLink = allLinks(mapTree({ id: 'x', title: 'x', children: [sub(tSpace)] }).spaces[0].stacks[0]).find((b) => b.title === 'g1')!.id
  const tBefore2 = JSON.stringify(tShape(tSpace))
  const realMove = api.move
  let moves = 0
  api.move = async (id: string, dest: { parentId: string; index?: number }) => {
    if (++moves === 1) await realMove(deepLink, { parentId: outside }) // another tab takes g1 away mid-run
    return realMove(id, dest)
  }
  const gets0 = gets
  const tRec2 = await runApply(api as unknown as BookmarksApi, tSpace, markSame([{ name: 'All', links: [0, 1, 2, 3, 4] }], tInput2), tInput2)
  api.move = realMove
  eq('nested tidy apply: a link that left its folder mid-run is skipped, the rest move', [tRec2.skipped, tShape(tSpace)], [
    ['g1'],
    { Tidy: [{ All: ['a1', 'a2', 'f1', 'b1'] }] },
  ])
  eq('nested tidy apply: each link is looked up once, by id, right before it moves', gets - gets0, 5)
  await runUndo(api as unknown as BookmarksApi, tRec2)
  eq('nested tidy undo: folders come back whole, and the link that left stays where it went', [JSON.stringify(tShape(tSpace)), mem.get(deepLink)?.parent], [tBefore2.replace('"g1"', ''), outside])

  eq('nested share: a stack with folders says it goes as one flat list', [shareNote({ links: 5, total: 5 }, true).detail, shareNote({ links: 5, total: 5 }).detail], [
    "Its folders are shared as one flat list. Anyone with the link sees a page with the stack's name, link titles and addresses. They don't need Stackboard.",
    "Anyone with the link sees a page with the stack's name, link titles and addresses. They don't need Stackboard.",
  ])
  eq('nested go links: links in folders are found too, after the stack\'s own', goEntries([], tree.spaces).map((e) => e.url).slice(0, 7), [
    'https://jrpass.example/', 'https://untitled.example/', 'https://late.example/', 'https://sushi.example/', 'https://ramen.example/', 'https://nishiki.example/', 'https://rota.example/',
  ])

  // Review fixes (3 Nov).
  // 1. The board builder writes each company space as a ManagedBookmarks folder holding its stacks
  //    (writeManagedBookmarks in site/teams/builder/builder.js). Chrome shows that list as one
  //    folder: it keeps the path-named stacks it had before 0.8.0, with no folders.
  const builderOut = [
    { toplevel_name: 'Acme Corp' },
    {
      name: '⚡ Engineering',
      children: [
        { name: 'Tools', children: [{ name: 'Jira', url: 'https://jira.example.com/' }, { name: 'CI', url: 'https://ci.example.com/' }] },
        { name: 'Docs', children: [{ name: 'Handbook', url: 'https://docs.example.com/handbook' }] },
      ],
    },
    { name: '🏥 People', children: [{ name: 'Benefits', children: [{ name: 'Portal', url: 'https://benefits.example.com/' }] }] },
  ]
  let mbSeq = 0
  type PolicyEntry = { name?: string; url?: string; children?: PolicyEntry[] }
  const asNode = (e: PolicyEntry): FolderNode => (e.url ? { id: `mb${++mbSeq}`, title: e.name ?? '', url: e.url } : { id: `mb${++mbSeq}`, title: e.name ?? '', children: (e.children ?? []).map(asNode) })
  const managed: FolderNode = { id: 'mbroot', title: builderOut[0].toplevel_name!, children: (builderOut.slice(1) as PolicyEntry[]).map(asNode) }
  const fromBuilder = managedFolderSpace(managed)
  eq('nested teams: the builder\'s ManagedBookmarks keep path-named stacks, no folders, read-only', fromBuilder?.stacks.map((s) => [s.title, s.bookmarks.length, 'folders' in s, s.readOnly]), [
    ['⚡ Engineering › Tools', 2, false, true],
    ['⚡ Engineering › Docs', 1, false, true],
    ['🏥 People › Benefits', 1, false, true],
  ])
  eq('nested teams: nest: false is only for ManagedBookmarks; an import still nests', planFolder(managed, { name: 'x', emoji: '📁', looseTitle: 'Links' }).space.stacks.map((s) => [s.title, (s.folders ?? []).map((f) => f.title)]), [
    ['⚡ Engineering', ['Tools', 'Docs']],
    ['🏥 People', ['Benefits']],
  ])

  // 3. A to-do stack is passed over whole by the clean-up, extra links and folders in it too.
  const todoRoot = fd('r2', 0, 'Stackboard', [
    fd('s2', 0, '🧪 Work', [
      fd('td', 0, 'This week', [
        ln('mk3', 0, 'Stackboard to-do list', `${MARK}cccccccccccccccc`),
        ln('hidden', 1, 'Hidden link', 'https://hidden.example/'),
        fd('hf', 2, 'Hidden folder', [ln('hidden2', 0, 'Hidden too', 'https://hidden2.example/')]),
      ]),
      fd('st', 1, 'Links', [ln('shown', 0, 'Shown', 'https://shown.example/')]),
    ]),
  ])
  eq('nested clean-up: a to-do stack is passed over whole, as the board shows it', boardLinks(todoRoot).map((l) => l.id), ['shown'])

  // 4. A to-do list moved inside another stack keeps its items: its marker counts as live.
  eq('nested to-do: markers at any depth are live', liveTodoIds(tree).sort(), ['abcdefghijklmnop', 'zzzzzzzzzzzzzzzz'])
  const lists = { abcdefghijklmnop: emptyList(), zzzzzzzzzzzzzzzz: emptyList(), qqqqqqqqqqqqqqqq: emptyList() }
  const swept = (live: string[]) => planSweep(lists, live, Object.keys(lists), Date.UTC(2026, 10, 3)).mark
  eq('nested to-do: the sweep marks only the list whose marker is gone, not one moved inside a stack', [swept(liveTodoIds(tree)), swept(['abcdefghijklmnop'])], [
    ['qqqqqqqqqqqqqqqq'],
    ['zzzzzzzzzzzzzzzz', 'qqqqqqqqqqqqqqqq'],
  ])
  eq('nested to-do: a tree without the marker list falls back to the to-do stacks', liveTodoIds({ ...tree, todoIds: undefined }), ['abcdefghijklmnop'])

  // 8. The share toast talks about folders only when links from them made it into the link.
  const own = [{ title: 'A', url: 'https://a.example/' }, { title: 'B', url: 'https://b.example/' }, { title: 'Script', url: 'javascript:void(0)' }]
  eq('nested share: folder links in the link are what the toast goes by', [carriesFolderLinks({ links: 3 }, own), carriesFolderLinks({ links: 2 }, own), carriesFolderLinks({ links: 1 }, [])], [true, false, true])
}

// ---------- 0.8.0: packed stacks (U1) ----------
import { PACK_MAX_ROWS, PACK_UNIT, packPlan, packedMove } from '../src/lib/packPlan'
import { PACKED_VERSION, parseSavedAppearance, rowsForOldBoard } from '../src/lib/appearance'
{
  // The Layout setting: Packed for everyone, settings saved before 0.8.0 included.
  eq('layout: Packed is the default', [DEFAULT_APPEARANCE.layout, parseAppearance(undefined).layout], ['packed', 'packed'])
  // Packed is for new installs only (3 Nov): saved settings with no layout key come from before
  // 0.8.0, and those boards keep Rows. parseAppearance fills a missing key; parseSavedAppearance reads storage.
  const oldSettings = { mode: 'dark', palette: 'nord', density: 'compact', bg: { kind: 'gradient' } }
  eq('layout: settings saved before 0.8.0 come back Rows', [parseSavedAppearance(oldSettings).layout, parseSavedAppearance(oldSettings).palette, parseAppearance(oldSettings).layout], ['rows', 'nord', 'packed'])
  eq('layout: nothing saved is a new board, Packed; a picked layout stands', [parseSavedAppearance(undefined).layout, parseSavedAppearance({ layout: 'packed' }).layout, parseSavedAppearance({ layout: 'rows' }).layout], ['packed', 'packed', 'rows'])
  const oldMirror = JSON.stringify({ ...bootMirror(parseAppearance(oldSettings)), settings: oldSettings })
  eq('layout: a boot copy from before 0.8.0 opens Rows on the first frame, no copy opens Packed', [settingsFromMirror(oldMirror).layout, settingsFromMirror(null).layout], ['rows', 'packed'])
  eq('layout: an update from before 0.8.0 writes Rows into the saved settings, never over a pick', [rowsForOldBoard(undefined), rowsForOldBoard(oldSettings), rowsForOldBoard({ layout: 'packed' }), rowsForOldBoard({ layout: 'rows' }), PACKED_VERSION], [
    { layout: 'rows' },
    { ...oldSettings, layout: 'rows' },
    null,
    null,
    '0.8.0',
  ])
  eq('layout: Rows survives storage', parseAppearance(JSON.parse(JSON.stringify({ layout: 'rows' }))).layout, 'rows')
  eq('layout: an unknown value falls back to Packed', ['masonry', 'ROWS', '', 3, null, { rows: true }].map((v) => parseAppearance({ layout: v }).layout), Array(6).fill('packed'))
  eq('layout: merging another setting keeps it, and a pick changes it', [mergeAppearance(parseAppearance({ layout: 'rows' }), { density: 'compact' }).layout, mergeAppearance(DEFAULT_APPEARANCE, { layout: 'rows' }).layout], ['rows', 'rows'])
  eq('layout: rides along in the boot copy', settingsFromMirror(JSON.stringify(bootMirror(parseAppearance({ layout: 'rows' })))).layout, 'rows')

  // Column-stable: stack i in column i mod N, starting one gap under the stack above it. With a
  // 28px gap and 4px rows, a 100px stack spans (100 + 28) / 4 = 32 rows.
  const gap = 28
  const heights = [100, 400, 200, 52, 300, 10, 72]
  const p = packPlan(heights, 3, gap)
  eq('pack: 4px rows on an ordinary board', [p.unit, PACK_UNIT], [4, 4])
  eq('pack: stack i goes in column i mod N, as in Rows', p.places.map((x) => x.column), [1, 2, 3, 1, 2, 3, 1])
  eq('pack: a stack starts on the row after the one above it in its column', p.places.map((x) => x.row), [1, 1, 1, 33, 108, 58, 53])
  eq('pack: a span is the height plus the gap, in whole rows', p.places.map((x) => x.span), [32, 107, 57, 20, 82, 10, 25])
  eq('pack: the space under each stack is the gap, at most a row more', heights.map((h, i) => p.places[i].span * p.unit - h - gap).filter((spare) => spare < 0 || spare >= p.unit), [])
  eq('pack: each column reads top to bottom in board order', [1, 2, 3].map((c) => {
    const rows = p.places.filter((x) => x.column === c).map((x) => x.row)
    return rows.every((r, i) => i === 0 || r > rows[i - 1])
  }), [true, true, true])
  eq('pack: under half a pixel over doesn\'t cost a row, a whole pixel does', packPlan([100.3, 101], 2, gap).places.map((x) => x.span), [32, 33])

  // Growing a stack in the first row moves only the stacks under it, and never sideways.
  const grown = packPlan([900, ...heights.slice(1)], 3, gap)
  eq('pack: growing a stack keeps every stack in its column', grown.places.map((x) => x.column), p.places.map((x) => x.column))
  eq('pack: growing a stack moves only the stacks under it', grown.places.map((x, i) => x.row - p.places[i].row), [0, 0, 0, 200, 0, 0, 200])

  eq('pack: one column stacks everything in order', packPlan([100, 50, 20], 1, gap).places, [
    { column: 1, row: 1, span: 32 },
    { column: 1, row: 33, span: 20 },
    { column: 1, row: 53, span: 12 },
  ])
  // The add-stack button (76px with its top margin) is item number `count`, so it takes the next
  // column, or the first one again under the first stack when the row is full.
  eq('pack: the add-stack button takes the next free column in the first row', packPlan([300, 120, 76], 3, gap).places[2], { column: 3, row: 1, span: 26 })
  eq('pack: the add-stack button goes under the first stack when the row is full', packPlan([300, 120, 76], 2, gap).places[2], { column: 1, row: 83, span: 26 })

  eq('pack: nothing to place', packPlan([], 4, gap), { unit: 4, places: [] })
  eq('pack: junk columns, heights and gap stay sane', packPlan([NaN, -5, 0], 0, -3).places, [
    { column: 1, row: 1, span: 1 },
    { column: 1, row: 2, span: 1 },
    { column: 1, row: 3, span: 1 },
  ])
  eq('pack: a fractional column count rounds down', packPlan([10, 10, 10, 10], 3.7, gap).places.map((x) => x.column), [1, 2, 3, 1])
  const tall = packPlan(Array(200).fill(1000), 1, gap)
  const last = tall.places[tall.places.length - 1]
  eq('pack: a board past the grid line limit gets taller rows instead', [tall.unit > PACK_UNIT, last.row + last.span - 1 <= PACK_MAX_ROWS, PACK_MAX_ROWS < 10000], [true, true, true])

  // The drag preview: each stack's corner if the dragged one landed at a new index, worked out by
  // packing the would-be order. Boxes are a packed board: columns 300px apart, the grid top at 100.
  const boxesOf = (hs: number[], n: number) => {
    const { unit, places } = packPlan(hs, n, gap)
    return places.map((q, i) => ({ left: (q.column - 1) * 300, top: 100 + (q.row - 1) * unit, height: hs[i] }))
  }
  const corners = (boxes: Array<{ left: number; top: number }>) => boxes.map(({ left, top }) => ({ left, top }))
  const mix = [80, 360, 400, 440, 120, 80, 240, 80, 160, 280, 40] // the e2e board's shape
  const board = boxesOf(mix, 4)
  const moved = (from: number, to: number) => {
    const order = mix.map((_, i) => i)
    order.splice(to, 0, ...order.splice(from, 1))
    const packed = boxesOf(order.map((i) => mix[i]), 4)
    const at: Array<{ left: number; top: number }> = []
    order.forEach((i, j) => (at[i] = { left: packed[j].left, top: packed[j].top }))
    return at
  }
  eq('preview: a stack dropped where it was moves nothing', packedMove(board, 4, 4, 4, gap), corners(board))
  eq('preview: every stack goes where packing the new order puts it', [packedMove(board, 4, 2, 4, gap), packedMove(board, 0, 10, 4, gap), packedMove(board, 9, 1, 4, gap)], [moved(4, 2), moved(0, 10), moved(9, 1)])
  const overlaps: string[] = []
  for (let from = 0; from < mix.length; from++) {
    for (let to = 0; to < mix.length; to++) {
      const at = packedMove(board, from, to, 4, gap)
      for (let i = 0; i < mix.length; i++) {
        for (let j = i + 1; j < mix.length; j++) {
          if (at[i].left === at[j].left && at[i].top < at[j].top + mix[j] && at[j].top < at[i].top + mix[i]) overlaps.push(`${from}>${to}: ${i}/${j}`)
        }
      }
    }
  }
  eq('preview: no two stacks overlap, whichever moves where', overlaps, [])
  eq('preview: a board with fewer stacks than columns', packedMove(boxesOf([50, 90], 4), 1, 0, 4, gap), [{ left: 300, top: 100 }, { left: 0, top: 100 }])
  eq('preview: indexes off the board change nothing', [packedMove(board, -1, 3, 4, gap), packedMove(board, 2, 11, 4, gap)], [corners(board), corners(board)])
}

// ---------- 0.8.0: what's new ----------
{
  const base = { early: false, shows070: 0, updated080: false, shows080: 0 }
  eq('whats new: a fresh 0.8.0 install sees no note', pickWhatsNew(base), null)
  eq('whats new: an update from before 0.8.0 sees the 0.8.0 note', pickWhatsNew({ ...base, updated080: true }), '080')
  eq('whats new: the Pro note goes first while it is pending', pickWhatsNew({ ...base, early: true, updated080: true }), '070')
  eq('whats new: the 0.8.0 note comes once the Pro note is answered or used up', [pickWhatsNew({ ...base, early: true, shows070: -1, updated080: true }), pickWhatsNew({ ...base, early: true, shows070: WHATS_NEW_SHOWS, updated080: true })], ['080', '080'])
  eq('whats new: an answered or used-up 0.8.0 note stays away', [pickWhatsNew({ ...base, updated080: true, shows080: -1 }), pickWhatsNew({ ...base, updated080: true, shows080: 3 })], [null, null])
  eq('whats new: three tabs at most', [stillPending(0), stillPending(2), stillPending(3), stillPending(-1)], [true, true, false, false])
  eq('whats new: the Pro line for Pro, the trial and early users only', [showProLine({ hasPro: true, early: false }), showProLine({ hasPro: false, early: true }), showProLine({ hasPro: false, early: false })], [true, true, false])
  const open = whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true })
  eq('whats new: the full 0.8.0 lead', open.lead, 'New in Stackboard 0.8.0: folders inside stacks, a Packed layout that closes the gaps under short stacks (Settings > Appearance > Layout), and share a stack as a link.')
  eq('whats new: the Pro line and the Packed offer', [open.pro, open.tryPacked], ['Pro adds due dates and a Today list, clean-up and AI tidy.', true])
  eq('whats new: no Pro line without Pro, the trial or an early board', whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: false }).pro, null)
  // 0.8.0 (3 Nov): the notes name the 14-day trial; early users without a list hear to-do lists moved into Pro.
  eq('whats new: the Pro note names the trial and counts to-do lists in Pro', proNoteText({ keepsTodo: false, trialOpen: true }), 'An optional upgrade with to-do lists, idle tabs that archive themselves, a daily snapshot of your board, and more looks. Try it free for 14 days, no card needed.')
  eq('whats new: an early user who had a list hears their lists stay free', proNoteText({ keepsTodo: true, trialOpen: true }), 'An optional upgrade: idle tabs archive themselves, your board gets a daily snapshot, to-do lists get due dates, and there are more looks. Try it free for 14 days, no card needed. Your to-do lists stay free either way.')
  eq('whats new: no trial line once the trial is used or running', [proNoteText({ keepsTodo: false, trialOpen: false }).includes('14 days'), proNoteText({ keepsTodo: true, trialOpen: false }).endsWith('Your to-do lists stay free either way.')], [false, true])
  eq('whats new: 0.8.0 tells an early user without a list that to-do lists moved into Pro, with the trial', whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true, todoMoved: true, trialOpen: true }).pro, 'To-do lists now come with Pro, along with due dates and a Today list, clean-up and AI tidy. Try it free for 14 days, no card needed.')
  eq('whats new: the trial line joins the plain Pro line too', whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true, trialOpen: true }).pro, 'Pro adds due dates and a Today list, clean-up and AI tidy. Try it free for 14 days, no card needed.')
  eq('whats new: already Packed, no offer', whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'packed', proLine: false }).tryPacked, false)
  const locked = whatsNew080({ lockAppearance: true, lockImportExport: false, layout: 'rows', proLine: false })
  eq('whats new: a company that manages appearance gets no layout line or button', [locked.lead, locked.tryPacked], ['New in Stackboard 0.8.0: folders inside stacks and share a stack as a link.', false])
  eq('whats new: with import and export locked, sharing goes unmentioned', whatsNew080({ lockAppearance: true, lockImportExport: true, layout: 'rows', proLine: false }).lead, 'New in Stackboard 0.8.0: folders inside stacks.')
}

// ---------- 0.9.0: help link ----------
import { HELP_URL, helpUrl } from '../src/lib/onboarding'
{
  eq('help link: the version rides in the hash', helpUrl('0.9.0'), 'https://getstackboard.com/support#v=0.9.0')
  eq('help link: no version, or a strange one, opens the plain page', [helpUrl(undefined), helpUrl('dev build')], [HELP_URL, HELP_URL])
}

// ---------- 0.9.0: what's new ----------
import { whatsNew090 } from '../src/lib/whatsNewPlan'
{
  const b = { early: false, shows070: 0, updated080: false, shows080: 0 }
  eq('whats new 0.9.0: an update from 0.8.0 shows the 0.9.0 note', pickWhatsNew({ ...b, updated090: true, shows090: 0 }), '090')
  eq('whats new 0.9.0: it takes the place of the 0.8.0 note, answered or not', [pickWhatsNew({ ...b, updated080: true, updated090: true, shows090: 0 }), pickWhatsNew({ ...b, updated080: true, updated090: true, shows090: -1 })], ['090', null])
  eq('whats new 0.9.0: the Pro note still goes first for early users', pickWhatsNew({ ...b, early: true, updated090: true, shows090: 0 }), '070')
  eq('whats new 0.9.0: without a 0.9.0 mark the 0.8.0 note works as before', pickWhatsNew({ ...b, updated080: true }), '080')
  const plain = whatsNew090({ lockAppearance: false, lockImportExport: false, layout: 'rows', missed080: false, todoMoved: false, trialOpen: true })
  eq('whats new 0.9.0: from 0.8.0, the free line and Pro with the trial', [plain.lead, plain.pro, plain.tryPacked], [
    'New in Stackboard 0.9.0: saving a page suggests the right stack.',
    'Stackboard Pro adds a Today strip, stack colours, a command bar (Ctrl+K) and looks that follow the time of day. Try it free for 14 days, no card needed.',
    false,
  ])
  const missed = whatsNew090({ lockAppearance: false, lockImportExport: false, layout: 'rows', missed080: true, todoMoved: true, trialOpen: false })
  eq('whats new 0.9.0: from before 0.8.0, the 0.8.0 items too, and to-do lists moved into Pro', [missed.lead, missed.pro, missed.tryPacked], [
    'New in Stackboard 0.9.0: folders inside stacks, a Packed layout that closes the gaps under short stacks (Settings > Appearance > Layout), share a stack as a link, and saving a page suggests the right stack.',
    'To-do lists now come with Stackboard Pro, along with a Today strip, stack colours, a command bar (Ctrl+K) and looks that follow the time of day.',
    true,
  ])
  eq('whats new 0.9.0: company locks drop Packed and sharing', whatsNew090({ lockAppearance: true, lockImportExport: true, layout: 'rows', missed080: true, todoMoved: false, trialOpen: false }).lead, 'New in Stackboard 0.9.0: folders inside stacks and saving a page suggests the right stack.')
}

// ---------- 0.8.0: the Pro card and finishing a purchase ----------
{
  const DAY = 86_400_000
  const now = Date.UTC(2026, 10, 3, 9, 0)
  eq('pro card: no checkout, nothing pending', [checkoutPending(null, now), checkoutPending(undefined, now)], [false, false])
  eq('pro card: a checkout opened an hour ago is pending', checkoutPending(now - 3_600_000, now), true)
  eq('pro card: a day later it is not', [checkoutPending(now - CHECKOUT_PENDING_MS, now), checkoutPending(now - 2 * DAY, now)], [false, false])
  eq('pro card: a clock that went backwards is not pending', checkoutPending(now + 60_000, now), false)
  eq('pro card: money', [money(299, 'usd'), money(499), money(250, 'eur'), money(100, 'zz')], ['$2.99', '$4.99', '€2.50', '1.00 ZZ'])
  eq('pro card: short date', shortDate(Date.UTC(2027, 10, 3, 8, 41)), '3 Nov 2027')
  const end = Date.UTC(2027, 10, 3, 8, 41)
  eq('pro card: a period end still ahead stays', currentPeriodEnd(end, 'year', now), end)
  eq('pro card: a passed yearly end moves on a year', currentPeriodEnd(end, 'year', Date.UTC(2027, 10, 20)), Date.UTC(2028, 10, 3, 8, 41))
  eq('pro card: years without news move on as many years', currentPeriodEnd(end, 'year', Date.UTC(2029, 11, 1)), Date.UTC(2030, 10, 3, 8, 41))
  eq('pro card: a monthly plan moves a month', currentPeriodEnd(Date.UTC(2026, 10, 1), 'month', Date.UTC(2026, 10, 5)), Date.UTC(2026, 11, 1))
  eq('pro card: days ago', [daysAgo(now, now), daysAgo(now - DAY - 1, now), daysAgo(now - 3 * DAY, now)], ['today', 'yesterday', '3 days ago'])

  const license = { key: 'SB-1A2B-9F2C', activationId: 'a', status: 'granted' as const, checkedAt: now, okAt: now, email: 'buyer@example.com', since: Date.UTC(2026, 10, 3, 8, 41) }
  const sub = { amount: 299, currency: 'usd', interval: 'year', periodEnd: end, startedAt: Date.UTC(2026, 10, 3, 8, 41), at: now }
  const full = proCard({ license, sub, now })
  eq('pro card: the plan line', full.plan, 'Yearly plan, $2.99 a year')
  eq('pro card: the details', full.rows, [
    { label: 'Renews', value: '3 Nov 2027' },
    { label: 'Pro since', value: '3 Nov 2026' },
    { label: 'Email', value: 'buyer@example.com' },
    { label: 'Key', value: 'SB-...-9F2C' },
    { label: 'Checked', value: 'today, with Polar' },
  ])
  eq('pro card: a cancelled plan says when it ends', proCard({ license, sub: { ...sub, cancelAtPeriodEnd: true }, now }).rows[0], { label: 'Ends', value: '3 Nov 2027 (cancelled)' })
  eq('pro card: a pasted key with nothing else shows only the key', proCard({ license: { key: 'SB-1A2B-9F2C' }, sub: null, now }), { plan: '', rows: [{ label: 'Key', value: 'SB-...-9F2C' }] })
  eq('pro card: a free plan shows no price', proCard({ license, sub: { ...sub, amount: 0 }, now }).plan, 'Yearly plan')

  const polarSub = { amount: 299, currency: 'usd', recurring_interval: 'year', current_period_end: '2027-11-03T08:41:49Z', cancel_at_period_end: false, started_at: '2026-11-03T08:41:49Z', status: 'active' }
  eq('pro card: a Polar subscription read', readSub(polarSub, now), { at: now, amount: 299, currency: 'usd', interval: 'year', periodEnd: Date.parse('2027-11-03T08:41:49Z'), cancelAtPeriodEnd: false, startedAt: Date.parse('2026-11-03T08:41:49Z') })
  eq('pro card: junk is no subscription', [readSub(null, now), readSub('x', now), readSub({ status: 'active' }, now)], [null, null, null])

  const prev = { key: 'SB-1', activationId: 'a', status: 'granted' as const, checkedAt: now - 5 * DAY, okAt: now - 5 * DAY }
  const answer = { benefit_id: PRO_BENEFIT_ID, status: 'granted', expires_at: null, created_at: '2026-11-03T08:41:50Z', customer: { email: 'buyer@example.com', name: 'B' } }
  const read = readValidation(200, answer, prev, now)
  eq('pro card: validate keeps the email and the purchase day', [read.email, read.since], ['buyer@example.com', Date.parse('2026-11-03T08:41:50Z')])
  eq('pro card: a later answer without them keeps what we had', readValidation(200, { benefit_id: PRO_BENEFIT_ID, status: 'granted' }, read, now).email, 'buyer@example.com')
  eq('pro card: a key for another product never brings its email', readValidation(200, { ...answer, benefit_id: 'other' }, prev, now).email, undefined)

  const base = { early: true, shows070: 0, updated080: false, shows080: 0 }
  eq('whats new: someone who bought Pro skips the Pro note', [pickWhatsNew({ ...base, paid: true }), pickWhatsNew({ ...base, paid: true, updated080: true })], [null, '080'])
}

// ---------- School mode: the pro, ai and rating locks ----------
import { NO_LOCKS } from '../src/lib/managedPlan'
import { offersTodo } from '../src/lib/proPlan'
import managedSchema from '../public/managed_schema.json'
{
  // Parsing: on with true (or the registry's DWORD 1), off by default, junk locks nothing.
  const school = parseManagedConfig({ lock: { pro: true, ai: true, rating: true } })
  eq('school: the three new locks parse', [school.lock.pro, school.lock.ai, school.lock.rating], [true, true, true])
  eq('school: they leave the other locks alone', school.lock, { appearance: false, starterPacks: false, importExport: false, pro: true, ai: true, rating: true })
  eq('school: the registry DWORD 1 locks too', parseLocks({ pro: 1, ai: 1, rating: 1 }), { ...NO_LOCKS, pro: true, ai: true, rating: true })
  eq('school: off by default', [NO_LOCKS.pro, NO_LOCKS.ai, NO_LOCKS.rating, parseLocks({}).pro, parseLocks(null).ai, parseManagedConfig({}).lock.rating, parseManagedConfig(undefined).lock.pro], [false, false, false, false, false, false, false])
  eq('school: junk values lock nothing', [parseLocks({ pro: 'yes', ai: 2, rating: {} }), parseLocks({ pro: 'true', ai: [true], rating: null }), parseLocks({ pro: 0, ai: false, rating: -1 }), parseLocks('lock everything')], [NO_LOCKS, NO_LOCKS, NO_LOCKS, NO_LOCKS])
  eq('school: the admin console and JSON-string forms unwrap', [
    parseManagedConfig({ lock: { Value: { pro: true } } }).lock.pro,
    parseManagedConfig({ lock: JSON.stringify({ ai: true }) }).lock.ai,
    parseLocks({ rating: { Value: true } }).rating,
    parseManagedConfig({ lock: { Value: { pro: true } } }).lock.ai,
  ], [true, true, true, false])
  eq('school: anyLock counts each new lock on its own', [anyLock({ ...NO_LOCKS, pro: true }), anyLock({ ...NO_LOCKS, ai: true }), anyLock({ ...NO_LOCKS, rating: true }), anyLock(NO_LOCKS)], [true, true, true, false])
  eq('school: a policy with only these locks still applies', [isEmptyConfig(school), isEmptyConfig(parseManagedConfig({ lock: { rating: true } })), isEmptyConfig(parseManagedConfig({ lock: { pro: false, ai: 'yes' } }))], [false, false, true])
  eq('school: the managed schema declares each lock the parser reads, as a switch', Object.entries(managedSchema.properties.lock.properties).map(([k, v]) => `${k}:${v.type}`), Object.keys(NO_LOCKS).map((k) => `${k}:boolean`))
  eq('school: the schema says what each new lock does', ['pro', 'ai', 'rating'].map((k) => (managedSchema.properties.lock.properties as Record<string, { title: string }>)[k].title), [
    'Hide Stackboard Pro: no prices, trial or upgrade prompts',
    'Turn off AI tidy and AI pick',
    'Never ask people to rate Stackboard',
  ])

  // Pro under the pro lock: a trial counts for nothing, a paid key keeps working.
  const DAY = 86_400_000
  const now = Date.UTC(2026, 11, 1)
  const good = { key: 'SB-1', activationId: 'a', status: 'granted' as const, checkedAt: now, okAt: now }
  eq('school pro: a running trial counts for nothing', proState({ license: null, trialStartedAt: now - DAY, now, lockPro: true }), { kind: 'free', trialUsed: true })
  eq('school pro: a paid key keeps working', proState({ license: good, trialStartedAt: now - DAY, now, lockPro: true }), { kind: 'pro' })
  eq('school pro: a key with a problem stays paused, with no trial to fall back on', proState({ license: { key: 'x', status: 'revoked' }, trialStartedAt: now - DAY, now, lockPro: true }), { kind: 'paused', reason: 'ended' })
  eq('school pro: no key and no trial is plain free', proState({ license: null, trialStartedAt: null, now, lockPro: true }), { kind: 'free', trialUsed: false })
  eq('school pro: without the lock the trial runs as before', [proState({ license: null, trialStartedAt: now - DAY, now, lockPro: false }), proState({ license: null, trialStartedAt: now - DAY, now })], [{ kind: 'trial', daysLeft: 13 }, { kind: 'trial', daysLeft: 13 }])
  eq('school pro: New stack offers To-do list only to someone who can make one', [offersTodo({ lockPro: true, canMake: false }), offersTodo({ lockPro: true, canMake: true }), offersTodo({ lockPro: false, canMake: false }), offersTodo({ lockPro: false, canMake: true })], [false, true, true, true])
  const trialHere = proState({ license: null, trialStartedAt: now - DAY, now, lockPro: true })
  eq('school pro: the trial unlocks no list, an early user who kept lists free still makes them', [offersTodo({ lockPro: true, canMake: canMakeTodo(trialHere, false) }), offersTodo({ lockPro: true, canMake: canMakeTodo(trialHere, true) })], [false, true])

  // No trial-end recap, auto-archive line or Pro note under the pro lock.
  const t0 = new Date(2026, 10, 3, 9, 0).getTime()
  const card = { trialStartedAt: t0 - 13 * DAY, now: t0, endingShows: 0, endedShows: 0, checkoutPending: false }
  const ended = { ...card, trialStartedAt: t0 - 15 * DAY, state: { kind: 'free', trialUsed: true } as const }
  eq('school pro: no trial-end recap, ending or ended', [pickTrialCard({ ...card, state: { kind: 'trial', daysLeft: 1 }, lockPro: true }), pickTrialCard({ ...ended, lockPro: true })], [null, null])
  eq('school pro: the same recap shows without the lock', [pickTrialCard({ ...card, state: { kind: 'trial', daysLeft: 1 } }), pickTrialCard(ended)], ['ending', 'ended'])
  eq('school pro: no auto-archive line, before or after a trial', [momentLine({ state: { kind: 'free', trialUsed: false }, shown: 0, lockPro: true }), momentLine({ state: { kind: 'free', trialUsed: true }, shown: 0, lockPro: true }), !!momentLine({ state: { kind: 'free', trialUsed: false }, shown: 0 })], [null, null, true])
  const notes = { early: true, shows070: 0, updated080: false, shows080: 0 }
  eq('school pro: an early user gets no Pro note, and the next note still comes', [pickWhatsNew({ ...notes, lockPro: true }), pickWhatsNew({ ...notes, lockPro: true, updated090: true, shows090: 0 }), pickWhatsNew(notes)], [null, '090', '070'])
  eq('school pro: the 0.8.0 note keeps its lead and drops the Pro line', [
    whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true, todoMoved: true, trialOpen: true, lockPro: true }).pro,
    whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true, lockPro: true }).lead,
  ], [null, 'New in Stackboard 0.8.0: folders inside stacks, a Packed layout that closes the gaps under short stacks (Settings > Appearance > Layout), and share a stack as a link.'])
  const n090 = whatsNew090({ lockAppearance: false, lockImportExport: false, layout: 'rows', missed080: true, todoMoved: true, trialOpen: true, lockPro: true })
  eq('school pro: the 0.9.0 note keeps the free line and drops Pro and the trial', [n090.lead, n090.pro, n090.tryPacked], [
    'New in Stackboard 0.9.0: folders inside stacks, a Packed layout that closes the gaps under short stacks (Settings > Appearance > Layout), share a stack as a link, and saving a page suggests the right stack.',
    null,
    true,
  ])

  // The ai lock: a note never names AI tidy while the company has it off.
  eq('school ai: the 0.8.0 Pro line leaves out AI tidy', [
    whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true, lockAi: true }).pro,
    whatsNew080({ lockAppearance: false, lockImportExport: false, layout: 'rows', proLine: true, todoMoved: true, trialOpen: true, lockAi: true }).pro,
  ], ['Pro adds due dates, a Today list and clean-up.', 'To-do lists now come with Pro, along with due dates, a Today list and clean-up. Try it free for 14 days, no card needed.'])

  // The rating lock: never, whichever rule would fire.
  const r = { opens: 40, firstSeen: t0 - 10 * DAY, now: t0, answered: false, links: 5 }
  eq('school rating: no rating card on a new tab, after a win or at a milestone', [shouldAskForRating({ ...r, lockRating: true }), shouldAskForRating({ ...r, trigger: 'win', lockRating: true }), shouldAskForRating({ ...r, trigger: 'milestone', lockRating: true })], [false, false, false])
  eq('school rating: the same board is asked without the lock', [shouldAskForRating(r), shouldAskForRating({ ...r, trigger: 'win' }), shouldAskForRating({ ...r, trigger: 'milestone' }), shouldAskForRating({ ...r, lockRating: false })], [true, true, true, true])
}

// ---------- 0.9.2: Pro for life, and the reverse trial for new installs ----------
import { LIFETIME_PRICE, LIFETIME_PRICE_2027, REVERSE_TRIAL, lifetimeCheckoutUrl, lifetimePrice, olderTrialWins, readTrial, reverseTrialOnInstall } from '../src/lib/proPlan'
import { REVERSE_CARD_DAYS, REVERSE_CARD_OPENS, REVERSE_CARD_SHOWS, REVERSE_CARD_WAIT_MS, reverseCardLine, reverseCardTitle, showReverseCard } from '../src/lib/nudgePlan'
{
  const DAY = 86_400_000
  const HOUR = 3_600_000
  const now = Date.UTC(2026, 10, 6, 9, 0)

  // Pro for life: its own checkout, labelled like the yearly one.
  eq('lifetime: the checkout link and the price', [lifetimeCheckoutUrl(), LIFETIME_PRICE], [CHECKOUT.lifetime, '$19'])
  eq('lifetime: $19 through 31 Dec, $29 and its own link from 1 Jan 2027',
    [lifetimePrice(FOUNDING_ENDS), lifetimePrice(FOUNDING_ENDS + 1), LIFETIME_PRICE_2027, lifetimeCheckoutUrl(undefined, FOUNDING_ENDS), lifetimeCheckoutUrl(undefined, FOUNDING_ENDS + 1)],
    ['$19', '$29', '$29', CHECKOUT.lifetime, 'https://buy.polar.sh/polar_cl_w9g0NA5cAMkaVmDeFzBjStjz2p2c1deiSxK4k3ot4TN'])
  const life = new URL(lifetimeCheckoutUrl({ surface: 'settings-lifetime', plan: 'auto-trial', version: '0.9.2' }))
  eq('lifetime: a labelled link keeps its checkout and carries four labels', [life.origin + life.pathname, [...life.searchParams.keys()].sort().join(',')], [CHECKOUT.lifetime, 'utm_campaign,utm_content,utm_medium,utm_source'])
  eq('lifetime: the labels say button, plan and version', [life.searchParams.get('utm_source'), life.searchParams.get('utm_medium'), life.searchParams.get('utm_content'), life.searchParams.get('utm_campaign')], ['extension', 'settings-lifetime', 'auto-trial', 'v0.9.2'])
  const lifeDev = new URL(lifetimeCheckoutUrl({ surface: 'trial-end-lifetime', plan: 'trial-ended', dev: true }))
  eq('lifetime: an unpacked build is labelled dev, and no version means no campaign', [lifeDev.searchParams.get('utm_source'), lifeDev.searchParams.get('utm_medium'), lifeDev.searchParams.get('utm_content'), lifeDev.searchParams.has('utm_campaign')], ['extension-dev', 'trial-end-lifetime', 'trial-ended', false])
  eq('lifetime: the yearly links stay as they were', [checkoutUrl(true, now), checkoutUrl(false, now), checkoutUrl(false, FOUNDING_ENDS + 1)], [CHECKOUT.early, CHECKOUT.founding, CHECKOUT.regular])

  // The thanks page sends { lifetime: true, amount, currency, started_at } for a Pro for life order.
  eq('lifetime: the hand-off plan reads as Pro for life', readSub({ lifetime: true, amount: 1900, currency: 'usd', started_at: '2026-11-06T08:00:00Z' }, now), { at: now, amount: 1900, currency: 'usd', lifetime: true, startedAt: Date.parse('2026-11-06T08:00:00Z') })
  eq('lifetime: it counts with nothing else, and period fields are dropped', [readSub({ lifetime: true }, now), readSub({ lifetime: true, recurring_interval: 'year', current_period_end: '2027-11-06T08:00:00Z' }, now)], [{ at: now, lifetime: true }, { at: now, lifetime: true }])
  eq('lifetime: only lifetime: true counts', [readSub({ lifetime: 'yes' }, now), readSub({ lifetime: 1 }, now)], [null, null])

  const license = { key: 'SB-1A2B-9F2C', activationId: 'a', status: 'granted' as const, checkedAt: now, okAt: now, email: 'buyer@example.com', since: Date.UTC(2026, 10, 6, 8, 0) }
  const card = proCard({ license, sub: { amount: 1900, currency: 'usd', lifetime: true, startedAt: Date.UTC(2026, 10, 6, 8, 0), at: now }, now })
  eq('lifetime: the Pro card says Pro for life, paid once', card.plan, 'Pro for life, $19 paid once')
  eq('lifetime: no renewal row, the rest as for a yearly key', card.rows, [
    { label: 'Pro since', value: '6 Nov 2026' },
    { label: 'Email', value: 'buyer@example.com' },
    { label: 'Key', value: 'SB-...-9F2C' },
    { label: 'Checked', value: 'today, with Polar' },
  ])
  eq('lifetime: no price from Polar means none on the card; cents stay when there are some', [proCard({ license, sub: { lifetime: true, at: now }, now }).plan, proCard({ license, sub: { lifetime: true, amount: 1950, currency: 'usd', at: now }, now }).plan], ['Pro for life', 'Pro for life, $19.50 paid once'])
  eq('lifetime: a round amount drops the cents only when asked', [money(1900, 'usd', true), money(1900), money(299, 'usd', true), money(100, 'zz', true)], ['$19', '$19.00', '$2.99', '1 ZZ'])

  // The reverse trial, decided by the service worker on install only.
  eq('reverse trial: the switch is on', REVERSE_TRIAL, true)
  eq('reverse trial: a fresh install with nothing synced starts it', reverseTrialOnInstall({ lockPro: false, trial: undefined, key: undefined }), true)
  eq('reverse trial: never under the pro lock, or with a trial or a key already synced', [
    reverseTrialOnInstall({ lockPro: true, trial: undefined, key: undefined }),
    reverseTrialOnInstall({ lockPro: false, trial: { startedAt: now - 30 * DAY }, key: undefined }),
    reverseTrialOnInstall({ lockPro: false, trial: undefined, key: { key: 'SB-1' } }),
  ], [false, false, false])
  eq('reverse trial: readTrial keeps the start and the auto mark', [readTrial({ startedAt: now, auto: true }), readTrial({ startedAt: now }), readTrial({ startedAt: now, auto: 'yes' }), readTrial({ startedAt: -1 }), readTrial(null)], [{ startedAt: now, auto: true }, { startedAt: now, auto: false }, { startedAt: now, auto: false }, null, null])
  eq('reverse trial: an auto trial newer than the one it replaced gives way', [
    olderTrialWins({ startedAt: now - 20 * DAY }, { startedAt: now, auto: true }),
    olderTrialWins({ startedAt: now - 20 * DAY, auto: true }, { startedAt: now, auto: true }),
  ], [true, true])
  eq('reverse trial: every other change stands', [
    olderTrialWins(undefined, { startedAt: now, auto: true }),
    olderTrialWins({ startedAt: now, auto: true }, undefined),
    olderTrialWins({ startedAt: now - DAY }, { startedAt: now }),
    olderTrialWins({ startedAt: now, auto: true }, { startedAt: now - 2 * DAY, auto: true }),
  ], [false, false, false, false])

  // The reverse-trial card.
  const start = now - 2 * DAY
  const base = { state: { kind: 'trial', daysLeft: 12 } as const, trialAuto: true, trialStartedAt: start, firstSeen: start, opens: 5, shows: 0, now, welcoming: false, checkoutPending: false }
  eq('reverse card: an auto trial two days in, on the fifth new tab', showReverseCard(base), true)
  eq('reverse card: from the third new tab', [1, 2, REVERSE_CARD_OPENS].map((opens) => showReverseCard({ ...base, opens })), [false, false, true])
  eq("reverse card: 20 hours after install, counted from this computer's first tab when that came later", [
    showReverseCard({ ...base, trialStartedAt: now - 19 * HOUR, firstSeen: now - 19 * HOUR, state: { kind: 'trial', daysLeft: 14 } }),
    showReverseCard({ ...base, trialStartedAt: now - REVERSE_CARD_WAIT_MS, firstSeen: now - REVERSE_CARD_WAIT_MS, state: { kind: 'trial', daysLeft: 14 } }),
    showReverseCard({ ...base, firstSeen: now - HOUR }),
  ], [false, true, false])
  eq('reverse card: while at least 3 days are left', [showReverseCard({ ...base, state: { kind: 'trial', daysLeft: REVERSE_CARD_DAYS } }), showReverseCard({ ...base, state: { kind: 'trial', daysLeft: 2 } })], [true, false])
  eq('reverse card: two tabs at most, retired when answered', [showReverseCard({ ...base, shows: 1 }), showReverseCard({ ...base, shows: REVERSE_CARD_SHOWS }), showReverseCard({ ...base, shows: -1 })], [true, false, false])
  eq('reverse card: never for an opt-in trial, a key, a trial that ended, the welcome screen, a pending checkout or the pro lock', [
    showReverseCard({ ...base, trialAuto: false }),
    showReverseCard({ ...base, state: { kind: 'pro' } }),
    showReverseCard({ ...base, state: { kind: 'free', trialUsed: true } }),
    showReverseCard({ ...base, welcoming: true }),
    showReverseCard({ ...base, checkoutPending: true }),
    showReverseCard({ ...base, lockPro: true }),
    showReverseCard({ ...base, trialStartedAt: null }),
  ], [false, false, false, false, false, false, false])
  eq('reverse card: the title names the last free day', reverseCardTitle(new Date(2026, 10, 6, 10, 0).getTime()), 'Pro is on, free until 20 Nov')
  eq('reverse card: the line, with the command bar key for the platform', [reverseCardLine(false), reverseCardLine(true)], [
    'Try Ctrl+K to jump anywhere, a to-do list, or a colour on a stack. Everything you make stays when the trial ends.',
    'Try ⌘K to jump anywhere, a to-do list, or a colour on a stack. Everything you make stays when the trial ends.',
  ])
  eq('corner: the reverse-trial card takes its turn like the others', [claimable(null, 'reverseTrial'), claimable('whatsNew', 'reverseTrial'), claimable('reverseTrial', 'trialEnd'), claimable('reverseTrial', 'reverseTrial')], [true, false, false, true])
  // The trial-end recap reads the state and the start only, so a trial that started by itself gets it too.
  const ending = { trialStartedAt: now - 13 * DAY, now, endingShows: 0, endedShows: 0, checkoutPending: false }
  eq('reverse trial: the recap comes at its end too', [pickTrialCard({ ...ending, state: { kind: 'trial', daysLeft: 1 } }), pickTrialCard({ ...ending, trialStartedAt: now - 15 * DAY, state: { kind: 'free', trialUsed: true } })], ['ending', 'ended'])
}

// ---------- 0.9.3: "What stopped you?" after a checkout with no purchase ----------
import { REVERSE_CARD_DELAY_MS, WHY_NOTE_MAX, WHY_NOT_AFTER_MS, WHY_NOT_DELAY_MS, WHY_NOT_MAX, WHY_NOT_WITHIN_MS, WHY_REASONS, showWhyNot, whyAnswer, whyNotOffersTrial } from '../src/lib/nudgePlan'
{
  const DAY = 86_400_000
  const MIN = 60_000
  const now = Date.UTC(2026, 10, 8, 9, 0)
  const at = now - 15 * MIN
  const free = { kind: 'free', trialUsed: false } as const
  const base = { state: free, checkoutAt: at, now, askedAt: 0, asked: 0, welcoming: false, ratingOpen: false }

  // When it asks.
  eq('why not: a free board 15 minutes after a checkout is asked', showWhyNot(base), true)
  eq('why not: the limits are 10 minutes, 7 days and three checkouts', [WHY_NOT_AFTER_MS, WHY_NOT_WITHIN_MS, WHY_NOT_MAX], [10 * MIN, 7 * DAY, 3])
  eq('why not: from 10 minutes after the checkout to 7 days after it', [
    showWhyNot({ ...base, checkoutAt: now - 9 * MIN }),
    showWhyNot({ ...base, checkoutAt: now - WHY_NOT_AFTER_MS }),
    showWhyNot({ ...base, checkoutAt: now - 3 * DAY }),
    showWhyNot({ ...base, checkoutAt: now - WHY_NOT_WITHIN_MS }),
    showWhyNot({ ...base, checkoutAt: now - WHY_NOT_WITHIN_MS - 1 }),
  ], [false, true, true, true, false])
  eq('why not: no checkout, or one stamped in the future, never asks', [showWhyNot({ ...base, checkoutAt: null }), showWhyNot({ ...base, checkoutAt: now + MIN })], [false, false])
  eq('why not: once per checkout, and a newer checkout asks again', [showWhyNot({ ...base, askedAt: at, asked: 1 }), showWhyNot({ ...base, askedAt: at - 2 * DAY, asked: 1 })], [false, true])
  eq('why not: three checkouts at most on this computer', [showWhyNot({ ...base, asked: WHY_NOT_MAX - 1 }), showWhyNot({ ...base, asked: WHY_NOT_MAX }), showWhyNot({ ...base, asked: 9 })], [true, false, false])
  eq('why not: on the trial, after it, and for a key whose plan ended (Renew Pro)', [
    showWhyNot({ ...base, state: { kind: 'trial', daysLeft: 5 } }),
    showWhyNot({ ...base, state: { kind: 'free', trialUsed: true } }),
    showWhyNot({ ...base, state: { kind: 'paused', reason: 'ended' } }),
  ], [true, true, true])
  eq('why not: never with Pro on, or with a key that is being checked or has a problem', [
    showWhyNot({ ...base, state: { kind: 'pro' } }),
    ...(['checking', 'offline', 'disabled', 'unknown-key', 'device-limit', 'removed'] as const).map((reason) => showWhyNot({ ...base, state: { kind: 'paused', reason } })),
  ], [false, false, false, false, false, false, false])
  eq('why not: never under the pro lock, on the welcome screen or with the rating ask open', [
    showWhyNot({ ...base, lockPro: true }),
    showWhyNot({ ...base, welcoming: true }),
    showWhyNot({ ...base, ratingOpen: true }),
    showWhyNot({ ...base, lockPro: false }),
  ], [false, false, false, true])
  eq('why not: it decides after the reverse-trial card, so it goes last', WHY_NOT_DELAY_MS > REVERSE_CARD_DELAY_MS, true)
  eq('corner: "what stopped you?" takes its turn like the others', [claimable(null, 'whyNot'), claimable('reverseTrial', 'whyNot'), claimable('whyNot', 'moment'), claimable('whyNot', 'whyNot')], [true, false, false, true])

  // What a picked answer sends.
  eq('why not: five answers in order, with the reasons the server accepts', WHY_REASONS.map((r) => `${r.reason}: ${r.label}`), ['looking: Just looking', 'try-first: Want to try it first', 'price: The price', 'payment: Payment method', 'other: Something else'])
  const answer = (p: Partial<Parameters<typeof whyAnswer>[0]>) => whyAnswer({ reason: 'price', state: free, trialAuto: false, lifetime: false, version: '0.9.3', ...p })
  eq('why not: an answer is the reason, the note, the plan, the product and the version, nothing else', JSON.stringify(answer({})), '{"reason":"price","note":"","plan":"free","product":"yearly","v":"0.9.3"}')
  eq('why not: the plan at the click, and which checkout it was', [
    answer({ reason: 'looking', state: { kind: 'trial', daysLeft: 3 }, trialAuto: true, lifetime: true }),
    answer({ reason: 'payment', state: { kind: 'free', trialUsed: true } }),
    answer({ reason: 'try-first', state: { kind: 'paused', reason: 'ended' } }),
  ].map((a) => `${a.reason} ${a.plan} ${a.product}`), ['looking auto-trial lifetime', 'payment trial-ended yearly', 'try-first paused yearly'])
  eq('why not: a note goes with Something else only, trimmed and cut at 300 characters', [
    answer({ reason: 'other', note: '  Need an invoice for work  ' }).note,
    answer({ reason: 'other', note: 'x'.repeat(400) }).note.length,
    answer({ reason: 'other' }).note,
    answer({ reason: 'price', note: 'typed, then picked The price' }).note,
  ], ['Need an invoice for work', WHY_NOTE_MAX, '', ''])
  eq('why not: the cap matches the server', WHY_NOTE_MAX, 300)
  eq('why not: Want to try it first offers the trial only when it was never used and the company allows it', [
    whyNotOffersTrial({ reason: 'try-first', trialStartedAt: null }),
    whyNotOffersTrial({ reason: 'try-first', trialStartedAt: now - 20 * DAY }),
    whyNotOffersTrial({ reason: 'try-first', trialStartedAt: null, lockPro: true }),
    whyNotOffersTrial({ reason: 'price', trialStartedAt: null }),
  ], [true, false, false, false])
}

// ---------- 0.9.4: one-tap switches during a trial, and what stops when it ends ----------
import { DEFAULT_ARCHIVE_AFTER } from '../src/lib/archivePlan'
import { joinList } from '../src/lib/statsPlan'
import { trialStopsLine, trialSwitches } from '../src/lib/nudgePlan'
{
  const HOUR = 3_600_000
  const views = (v: ReturnType<typeof trialSwitches>) => v.map((s) => `${s.key} ${s.on ? 'on' : 'off'}: ${s.label}`)

  // The switches on the reverse-trial card and in Settings > Stackboard Pro during a trial.
  eq('trial switches: auto-archive goes to 12 hours, one of the choices in Settings', [DEFAULT_ARCHIVE_AFTER, ARCHIVE_AFTER.some((c) => c.ms === DEFAULT_ARCHIVE_AFTER && c.label === '12 hours')], [12 * HOUR, true])
  eq('trial switches: both off, two buttons, auto-archive first', views(trialSwitches({ archiveAfter: null, stripOn: false, switched: [] })), [
    'archive off: Turn on auto-archive',
    'strip off: Show the Today strip',
  ])
  eq('trial switches: once switched on from here, the button says so', views(trialSwitches({ archiveAfter: DEFAULT_ARCHIVE_AFTER, stripOn: false, switched: ['archive'] })), [
    'archive on: Auto-archive is on: idle tabs save themselves after 12 hours',
    'strip off: Show the Today strip',
  ])
  eq('trial switches: both switched on from here', views(trialSwitches({ archiveAfter: DEFAULT_ARCHIVE_AFTER, stripOn: true, switched: ['archive', 'strip'] })), [
    'archive on: Auto-archive is on: idle tabs save themselves after 12 hours',
    'strip on: Today strip is on',
  ])
  eq('trial switches: no button for a feature that was on already', [
    views(trialSwitches({ archiveAfter: 6 * HOUR, stripOn: false, switched: [] })),
    views(trialSwitches({ archiveAfter: null, stripOn: true, switched: [] })),
  ], [['strip off: Show the Today strip'], ['archive off: Turn on auto-archive']])
  eq('trial switches: nothing when both were on already, so the Settings row goes', trialSwitches({ archiveAfter: DEFAULT_ARCHIVE_AFTER, stripOn: true, switched: [] }), [])
  eq('trial switches: switched off again (in Settings or on another computer), the button comes back', views(trialSwitches({ archiveAfter: null, stripOn: false, switched: ['archive', 'strip'] })), [
    'archive off: Turn on auto-archive',
    'strip off: Show the Today strip',
  ])
  eq('trial switches: the line names the time picked later in Settings', [6 * HOUR, 24 * HOUR, 7 * 24 * HOUR].map((ms) => trialSwitches({ archiveAfter: ms, stripOn: true, switched: ['archive'] })[0]?.label), [
    'Auto-archive is on: idle tabs save themselves after 6 hours',
    'Auto-archive is on: idle tabs save themselves after 1 day',
    'Auto-archive is on: idle tabs save themselves after 1 week',
  ])

  // The trial-end recap's line after the numbers: what stops, from what's switched on.
  const start = new Date(2026, 10, 6, 10, 0).getTime() // the trial ends on 20 Nov
  const line = (card: 'ending' | 'ended', archiveOn: boolean, stripOn: boolean) => trialStopsLine({ card, trialStartedAt: start, archiveOn, stripOn })
  eq('trial stops: before the end, auto-archive is named only while it is on', [line('ending', true, false), line('ending', false, false)], [
    'When it ends on 20 Nov, auto-archive and daily snapshots stop. Everything you made stays.',
    'When it ends on 20 Nov, daily snapshots stop. Everything you made stays.',
  ])
  eq('trial stops: before the end, the Today strip too while it is on', [line('ending', true, true), line('ending', false, true)], [
    'When it ends on 20 Nov, auto-archive, daily snapshots and the Today strip stop. Everything you made stays.',
    'When it ends on 20 Nov, daily snapshots and the Today strip stop. Everything you made stays.',
  ])
  eq('trial stops: after the end, the same names in the past', [line('ended', true, false), line('ended', false, false), line('ended', true, true), line('ended', false, true)], [
    'Auto-archive and daily snapshots have stopped. Everything you made stays.',
    'Daily snapshots have stopped. Everything you made stays.',
    'Auto-archive, daily snapshots and the Today strip have stopped. Everything you made stays.',
    'Daily snapshots and the Today strip have stopped. Everything you made stays.',
  ])
  eq(
    'trial stops: the date is the day and the short month, no leading zero, across a month end',
    trialStopsLine({ card: 'ending', trialStartedAt: new Date(2026, 10, 17, 23, 30).getTime(), archiveOn: false, stripOn: false }),
    'When it ends on 1 Dec, daily snapshots stop. Everything you made stays.',
  )
  eq('trial stops: the same last day the reverse-trial card names', line('ending', false, false).startsWith(`When it ends on ${reverseCardTitle(start).replace('Pro is on, free until ', '')}, `), true)
  eq('trial stops: the list reads like the stats line', [joinList(['a']), joinList(['a', 'b']), joinList(['a', 'b', 'c'])], ['a', 'a and b', 'a, b and c'])

  // The copy rules: plain words, no dashes or dots between them.
  const words = [
    ...views(trialSwitches({ archiveAfter: null, stripOn: false, switched: [] })),
    ...views(trialSwitches({ archiveAfter: DEFAULT_ARCHIVE_AFTER, stripOn: true, switched: ['archive', 'strip'] })),
    ...(['ending', 'ended'] as const).flatMap((c) => [line(c, true, true), line(c, false, false)]),
  ]
  // Em dash, en dash and middle dot, by code point.
  eq('trial copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
}

// ---------- 0.9.4: the founding offer on Pro for life, after The price ----------
import { LIFETIME_OFFER_PRICE, lifetimeOfferUrl } from '../src/lib/proPlan'
import { WHY_PRICE_OFFER, whyNotOffersPrice } from '../src/lib/nudgePlan'
{
  const before = Date.UTC(2026, 10, 10, 9, 0)
  eq('price offer: The price brings it until the founding price ends, and not a second later', [
    whyNotOffersPrice({ reason: 'price', now: before }),
    whyNotOffersPrice({ reason: 'price', now: FOUNDING_ENDS }),
    whyNotOffersPrice({ reason: 'price', now: FOUNDING_ENDS + 1 }),
  ], [true, true, false])
  eq('price offer: never under the company pro lock', [whyNotOffersPrice({ reason: 'price', now: before, lockPro: true }), whyNotOffersPrice({ reason: 'price', now: before, lockPro: false })], [false, true])
  eq('price offer: no other answer brings it', (['looking', 'try-first', 'payment', 'other'] as const).map((reason) => whyNotOffersPrice({ reason, now: before })), [false, false, false, false])
  eq('price offer: the line and the button', [WHY_PRICE_OFFER.line, WHY_PRICE_OFFER.button, LIFETIME_OFFER_PRICE, LIFETIME_PRICE], [
    "Here's a founding offer: Pro for life for $9.99 (usually $19), until 31 Dec, Singapore time.",
    'Get Pro for life for $9.99',
    '$9.99',
    '$19',
  ])
  eq(
    'price offer: 31 Dec in the line is the last day of the founding price, Singapore time',
    [FOUNDING_ENDS, new Date(FOUNDING_ENDS).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' })],
    [Date.parse('2026-12-31T15:59:59Z'), '31 Dec'],
  )
  eq('price offer: its own checkout link, and the public Pro for life link stays the $19 one', [CHECKOUT.lifetimeOffer, lifetimeOfferUrl(), lifetimeCheckoutUrl()], [
    'https://buy.polar.sh/polar_cl_fdIwiaHAZZJmWaP3q3P2nywkOuzRrtaC5wyPh1cbRTo',
    'https://buy.polar.sh/polar_cl_fdIwiaHAZZJmWaP3q3P2nywkOuzRrtaC5wyPh1cbRTo',
    'https://buy.polar.sh/polar_cl_ypdUWh3QdU4DghsZoSm7xcIG6SoBFZaC8Bl9b1Ad37W',
  ])
  const offer = new URL(lifetimeOfferUrl({ surface: 'why-price-offer', plan: 'trial-ended', version: '0.9.4' }))
  eq(
    'price offer: the link carries the usual labels, why-price-offer as the button',
    [offer.origin + offer.pathname, offer.searchParams.get('utm_source'), offer.searchParams.get('utm_medium'), offer.searchParams.get('utm_content'), offer.searchParams.get('utm_campaign')],
    [CHECKOUT.lifetimeOffer, 'extension', 'why-price-offer', 'trial-ended', 'v0.9.4'],
  )
}

// ---------- 0.9.5: one free AI tidy per person ----------
// The server's budget is plain JavaScript in site/api/_lib/freeTidy.js, with no imports, so it's tested here.
import { FREE_LINKS, FREE_RUNS, createFreeGate, dayPrefix, fits, freeDay, markerLinks, markerPath, readBudget, tally } from '../site/api/_lib/freeTidy.js'
import { FREE_TIDY_NOTE, TIDY_LABEL, tidyAccess } from '../src/lib/tidyPlan'
{
  // The daily budget all free runs share.
  eq('free tidy budget: 300 runs and 30,000 links a day', [FREE_RUNS, FREE_LINKS], [300, 30000])
  eq('free tidy budget: runs count towards the UTC day', [freeDay(Date.UTC(2026, 10, 12, 23, 59, 59)), freeDay(Date.UTC(2026, 10, 13, 0, 0, 0))], ['2026-11-12', '2026-11-13'])
  eq("free tidy budget: a marker sits in its day's folder, named by its link count", [dayPrefix('2026-11-12'), markerPath('2026-11-12', 137)], ['free-tidy/2026-11-12/', 'free-tidy/2026-11-12/137.json'])
  eq("free tidy budget: the count reads back with the store's random suffix or without; a name without one counts no links", [
    markerLinks('free-tidy/2026-11-12/137-Ab3xYz9QpL.json'),
    markerLinks('free-tidy/2026-11-12/12.json'),
    markerLinks('free-tidy/2026-11-12/odd-name.json'),
    markerLinks(''),
  ], [137, 12, 0, 0])
  eq("free tidy budget: a day's tally counts every marker as a run", [
    tally(['free-tidy/2026-11-12/137-a1.json', 'free-tidy/2026-11-12/5-b2.json', 'free-tidy/2026-11-12/odd-name.json']),
    tally([]),
  ], [{ runs: 3, links: 142 }, { runs: 0, links: 0 }])
  const budget = readBudget({})
  eq('free tidy budget: a run fits while the day stays within 300 runs and 30,000 links, both included', [
    fits({ runs: 0, links: 0 }, 600, budget),
    fits({ runs: 299, links: 29400 }, 600, budget),
    fits({ runs: 300, links: 0 }, 1, budget),
    fits({ runs: 10, links: 29401 }, 600, budget),
    fits({ runs: 10, links: 30000 }, 1, budget),
  ], [true, true, false, false, false])
  eq('free tidy budget: FREE_TIDY_RUNS and FREE_TIDY_LINKS can change it, and 0 stops free runs', [
    readBudget({ FREE_TIDY_RUNS: '50', FREE_TIDY_LINKS: '5000' }),
    readBudget({ FREE_TIDY_RUNS: '0' }),
    readBudget({ FREE_TIDY_RUNS: ' 12 ', FREE_TIDY_LINKS: '' }),
    readBudget({ FREE_TIDY_RUNS: '-1', FREE_TIDY_LINKS: '1e3' }),
    fits({ runs: 0, links: 0 }, 1, readBudget({ FREE_TIDY_RUNS: '0' })),
  ], [{ runs: 50, links: 5000 }, { runs: 0, links: 30000 }, { runs: 12, links: 30000 }, { runs: 300, links: 30000 }, false])

  // Who gets it.
  const access = (p: Partial<Parameters<typeof tidyAccess>[0]>) => tidyAccess({ state: { kind: 'free', trialUsed: false }, activated: false, freeUsed: false, lockAi: false, lockPro: false, ...p })
  eq('free tidy: free and trial boards, and a key that is paused, get it while it is unused', [
    access({}),
    access({ state: { kind: 'free', trialUsed: true } }),
    access({ state: { kind: 'trial', daysLeft: 9 } }),
    ...(['ended', 'offline', 'disabled', 'unknown-key', 'device-limit', 'removed'] as const).map((reason) => access({ state: { kind: 'paused', reason }, activated: true })),
  ], ['free', 'free', 'free', 'free', 'free', 'free', 'free', 'free', 'free'])
  eq('free tidy: once used, or until that is known, there is none', [access({ freeUsed: true }), access({ freeUsed: null }), access({ state: { kind: 'trial', daysLeft: 3 }, freeUsed: true })], [null, null, null])
  eq('free tidy: a paid key gets Tidy as before, whatever the free tidy says', [
    access({ state: { kind: 'pro' }, activated: true }),
    access({ state: { kind: 'pro' }, activated: true, freeUsed: true }),
    access({ state: { kind: 'pro' }, activated: true, freeUsed: null }),
  ], ['paid', 'paid', 'paid'])
  eq('free tidy: a key with no activation here, or on its first check, gets neither', [access({ state: { kind: 'pro' }, activated: false }), access({ state: { kind: 'paused', reason: 'checking' } })], [null, null])
  eq('free tidy: the ai lock hides Tidy from everyone, the pro lock hides the free one', [
    access({ lockAi: true }),
    access({ state: { kind: 'pro' }, activated: true, lockAi: true }),
    access({ lockPro: true }),
    access({ state: { kind: 'free', trialUsed: true }, lockPro: true }),
    access({ state: { kind: 'pro' }, activated: true, lockPro: true }),
  ], [null, null, null, null, 'paid'])

  // What it sends, and how the answers read.
  const one = { links: [{ title: 'A', url: 'https://a.example/' }], ids: ['1'], stacks: [] }
  eq('free tidy: the same space goes with free: true and no key', JSON.stringify(tidyBody('Home', one, null)), '{"scope":"space","space":"Home","links":[{"title":"A","url":"https://a.example/"}],"free":true}')
  eq('free tidy: a paid run sends its key and no free flag, as before', JSON.stringify(tidyBody('Home', one, { key: 'SB-1', activationId: 'act' })), '{"scope":"space","space":"Home","links":[{"title":"A","url":"https://a.example/"}],"license":{"key":"SB-1","activationId":"act"}}')
  eq('free tidy: the answers to a free run', [
    readAnswer(429, { ok: false, reason: 'free-cap' }, 6, true),
    readAnswer(429, { ok: false, reason: 'busy' }, 6, true),
    readAnswer(402, { ok: false, reason: 'pro' }, 6, true),
    readAnswer(503, { ok: false, reason: 'free-check' }, 6, true),
    readAnswer(503, { ok: false, reason: 'not-ready' }, 6, true),
    readAnswer(403, { ok: false }, 6, true),
    'plan' in readAnswer(200, { ok: true, board: { spaces: [{ stacks: [{ name: 'A', links: [0] }] }] } }, 1, true),
  ], [{ error: 'free-cap' }, { error: 'busy' }, { error: 'not-ready' }, { error: 'busy' }, { error: 'not-ready' }, { error: 'busy' }, true])
  eq('free tidy: a paid run reads its answers as before', [readAnswer(402, { reason: 'pro' }, 6), readAnswer(429, { reason: 'daily-cap' }, 6)], [{ error: 'pro' }, { error: 'cap' }])
  eq('free tidy: the words', [TIDY_LABEL.free, TIDY_LABEL.paid, FREE_TIDY_NOTE.text, FREE_TIDY_NOTE.link, TIDY_ERRORS['free-cap']], [
    'Tidy (free once)',
    'Tidy',
    'That was your free tidy. Pro tidies any space, any time.',
    'See Pro',
    'Free tidies are used up for today. Try again tomorrow.',
  ])
}

// ---------- 0.9.5: the December founding-price note ----------
import { FOUNDING_LAST_DAYS_FROM, FOUNDING_NOTE, FOUNDING_NOTE_DELAY_MS, FOUNDING_NOTE_FROM, FOUNDING_NOTE_OPENS, FOUNDING_NOTE_WAIT_MS, foundingNote, foundingNoteSettled, foundingWindow } from '../src/lib/nudgePlan'
{
  const DAY = 86_400_000
  const HOUR = 3_600_000
  const sgt = (iso: string) => Date.parse(`${iso}+08:00`)
  eq('founding note: the windows open on 1 Dec and on 28 Dec, 00:00 Singapore time', [FOUNDING_NOTE_FROM, FOUNDING_LAST_DAYS_FROM], [sgt('2026-12-01T00:00:00'), sgt('2026-12-28T00:00:00')])
  eq('founding note: the second window is the last four days before the founding price ends', FOUNDING_LAST_DAYS_FROM, FOUNDING_ENDS + 1000 - 4 * DAY)
  eq('founding note: the windows by the clock', [
    foundingWindow(sgt('2026-11-30T23:59:59')),
    foundingWindow(sgt('2026-12-01T00:00:00')),
    foundingWindow(sgt('2026-12-15T12:00:00')),
    foundingWindow(sgt('2026-12-27T23:59:59')),
    foundingWindow(sgt('2026-12-28T00:00:00')),
    foundingWindow(FOUNDING_ENDS),
    foundingWindow(FOUNDING_ENDS + 1),
    foundingWindow(sgt('2027-03-01T00:00:00')),
  ], [null, 'december', 'december', 'december', 'last-days', 'last-days', null, null])

  const base = {
    state: { kind: 'free', trialUsed: false } as const,
    early: false,
    now: sgt('2026-12-02T12:00:00'),
    shown: null,
    opens: 10,
    firstSeen: sgt('2026-11-20T09:00:00'),
    welcoming: false,
    checkoutPending: false,
  }
  const last = sgt('2026-12-29T12:00:00')
  eq('founding note: before 1 Dec, nothing', [foundingNote({ ...base, now: sgt('2026-11-30T20:00:00') }), foundingNote({ ...base, now: sgt('2026-11-10T09:00:00') })], [null, null])
  eq('founding note: a free board in the first window, on one new tab', [foundingNote(base), foundingNote({ ...base, shown: 'december' })], ['december', null])
  eq('founding note: once more in the last four days, whether or not it showed before', [
    foundingNote({ ...base, now: last, shown: 'december' }),
    foundingNote({ ...base, now: last }),
    foundingNote({ ...base, now: last, shown: 'last-days' }),
  ], ['last-days', 'last-days', null])
  eq('founding note: up to the deadline, and nothing after it', [foundingNote({ ...base, now: FOUNDING_ENDS }), foundingNote({ ...base, now: FOUNDING_ENDS + 1 }), foundingNote({ ...base, now: sgt('2027-01-02T09:00:00') })], ['last-days', null, null])
  eq('founding note: trial boards too, and boards whose trial ended', [foundingNote({ ...base, state: { kind: 'trial', daysLeft: 6 } }), foundingNote({ ...base, state: { kind: 'free', trialUsed: true }, now: last })], ['december', 'last-days'])
  eq('founding note: never for an early user, who keeps $2.99 whenever they buy', [foundingNote({ ...base, early: true }), foundingNote({ ...base, early: true, now: last }), foundingNote({ ...base, early: true, state: { kind: 'trial', daysLeft: 6 } })], [null, null, null])
  eq('founding note: never for a paid key, or a key that is paused', [
    foundingNote({ ...base, state: { kind: 'pro' } }),
    foundingNote({ ...base, state: { kind: 'pro' }, now: last }),
    ...(['ended', 'checking', 'offline'] as const).map((reason) => foundingNote({ ...base, state: { kind: 'paused', reason } })),
  ], [null, null, null, null, null])
  eq('founding note: never under the company pro lock', [foundingNote({ ...base, lockPro: true }), foundingNote({ ...base, lockPro: true, now: last }), foundingNote({ ...base, lockPro: false })], [null, null, 'december'])
  eq('founding note: not on the welcome screen, or while a checkout from this computer is pending', [foundingNote({ ...base, welcoming: true }), foundingNote({ ...base, checkoutPending: true })], [null, null])
  eq('founding note (0.9.12): it waits for the 10th new tab and a week since the first, on this computer', [
    foundingNote({ ...base, opens: FOUNDING_NOTE_OPENS - 1 }),
    foundingNote({ ...base, opens: FOUNDING_NOTE_OPENS }),
    foundingNote({ ...base, firstSeen: base.now - FOUNDING_NOTE_WAIT_MS + 1 }),
    foundingNote({ ...base, firstSeen: base.now - FOUNDING_NOTE_WAIT_MS }),
    [FOUNDING_NOTE_OPENS, FOUNDING_NOTE_WAIT_MS],
  ], [null, 'december', null, 'december', [10, 7 * DAY]])
  eq('founding note (0.9.12): the 3 tabs and 20 hours of the reverse-trial card are no longer enough', [
    foundingNote({ ...base, opens: REVERSE_CARD_OPENS, firstSeen: base.now - REVERSE_CARD_WAIT_MS }),
    foundingNote({ ...base, opens: REVERSE_CARD_OPENS }),
    foundingNote({ ...base, firstSeen: base.now - 20 * HOUR }),
  ], [null, null, null])
  eq('founding note (0.9.12): day 2 with 5 new tabs gets nothing, day 8 with 12 gets the note', [
    foundingNote({ ...base, opens: 5, firstSeen: base.now - 2 * DAY }),
    foundingNote({ ...base, opens: 12, firstSeen: base.now - 8 * DAY }),
    foundingNote({ ...base, opens: 12, firstSeen: base.now - 2 * DAY }),
    foundingNote({ ...base, opens: 5, firstSeen: base.now - 8 * DAY }),
  ], [null, 'december', null, null])
  eq('founding note (0.9.12): the wait on its own, as the card about the year asks it', [
    foundingNoteSettled({ opens: 10, firstSeen: base.now - 7 * DAY, now: base.now }),
    foundingNoteSettled({ opens: 9, firstSeen: base.now - 60 * DAY, now: base.now }),
    foundingNoteSettled({ opens: 400, firstSeen: base.now - 6 * DAY, now: base.now }),
  ], [true, false, false])
  eq('founding note: the words', [FOUNDING_NOTE.title, FOUNDING_NOTE.line, FOUNDING_NOTE.button], [
    '$2.99 a year ends on 31 Dec',
    'It ends at 23:59 Singapore time. After that Pro is $9.99 a year. If you join before then, it stays $2.99 while you keep Pro.',
    'See Pro',
  ])
  eq('founding note: the prices are the ones Settings shows either side of the deadline', [priceLabel(false, FOUNDING_ENDS), priceLabel(false, FOUNDING_ENDS + 1)], ['$2.99 a year', '$9.99 a year'])
  eq('founding note: it decides after "what stopped you?" and takes its turn in the corner', [
    FOUNDING_NOTE_DELAY_MS > WHY_NOT_DELAY_MS,
    claimable(null, 'founding'),
    claimable('whyNot', 'founding'),
    claimable('founding', 'moment'),
    claimable('founding', 'founding'),
  ], [true, true, false, false, true])

  // The copy rules: plain words, no dashes or dots between them.
  const words = [FOUNDING_NOTE.title, FOUNDING_NOTE.line, FOUNDING_NOTE.button, FREE_TIDY_NOTE.text, FREE_TIDY_NOTE.link, TIDY_LABEL.free, TIDY_ERRORS['free-cap']]
  // Em dash, en dash and middle dot, by code point.
  eq('0.9.5 copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
}

// ---------- 0.9.6: the tidy coach mark after an import, and the rating ask after a tidy ----------
import { TIDY_COACH, TIDY_COACH_DELAY_MS, TIDY_COACH_MIN_LINKS, coachAccess, coachBody, coachSpace, tidyCoach } from '../src/lib/tidyCoachPlan'
import { RATING_MILESTONE_DAYS, RATING_WIN_DELAY_MS, tidyRatingStep } from '../src/lib/onboarding'
{
  // Which space it points at: 15 to 600 links, the most of them, the first of equals.
  eq("tidy coach: the floor is 15 links and the cap is Tidy's own 600", [TIDY_COACH_MIN_LINKS, TIDY_MAX_LINKS], [15, 600])
  eq('tidy coach: a space of 15 to 600 links, both included', [
    coachSpace([{ id: 'a', links: 14 }]),
    coachSpace([{ id: 'a', links: 15 }]),
    coachSpace([{ id: 'a', links: 600 }]),
    coachSpace([{ id: 'a', links: 601 }]),
    coachSpace([]),
  ], [null, 'a', 'a', null, null])
  eq('tidy coach: of several new spaces, the one with the most links within the limits, the first of equals', [
    coachSpace([{ id: 'a', links: 20 }, { id: 'b', links: 300 }, { id: 'c', links: 900 }]),
    coachSpace([{ id: 'a', links: 40 }, { id: 'b', links: 40 }]),
    coachSpace([{ id: 'a', links: 3 }, { id: 'b', links: 650 }, { id: 'c', links: 16 }]),
    coachSpace([{ id: 'a', links: 12 }, { id: 'b', links: 14 }]),
  ], ['b', 'a', 'c', null])
  // The import counts a new space's links as Tidy does: links in folders inside a stack count, a to-do stack doesn't.
  const bm = (id: string) => ({ id, title: id, url: `https://${id}.example/`, parentStackId: 'K' })
  const imported: Space = {
    id: 'N',
    rawTitle: '⭐ Bookmarks bar',
    name: 'Bookmarks bar',
    emoji: '⭐',
    stacks: [
      { id: 'T', title: 'To do', parentSpaceId: 'N', bookmarks: [], todo: { id: 'todo-x', anchorId: 'm' } },
      { id: 'K', title: 'Reading', parentSpaceId: 'N', bookmarks: Array.from({ length: 10 }, (_, i) => bm(`r${i}`)), folders: [{ id: 'F', title: 'Deep', parentId: 'K', bookmarks: Array.from({ length: 5 }, (_, i) => bm(`d${i}`)), folders: [] }] },
    ],
  }
  eq('tidy coach: links in a folder inside a stack count towards the 15, as Tidy sends them', [tidyInput(imported).links.length, coachSpace([{ id: imported.id, links: tidyInput(imported).links.length }])], [15, 'N'])

  // Who sees it.
  const base = { spaces: [{ id: 'x', links: 20 }], access: 'free' as const, shown: false, lockAi: false, lockPro: false }
  eq('tidy coach: for the free tidy while it is unused, and for a paid key', [tidyCoach(base), tidyCoach({ ...base, access: 'paid' })], ['x', 'x'])
  eq("tidy coach: not for someone who can't press Tidy; not known yet still names the space, and the mark waits for it", [tidyCoach({ ...base, access: null }), tidyCoach({ ...base, access: undefined })], [null, 'x'])
  eq('tidy coach: once per Chrome profile', [tidyCoach({ ...base, shown: true }), tidyCoach({ ...base, access: 'paid', shown: true })], [null, null])
  eq('tidy coach: never under the company ai or pro lock, a paid key included', [
    tidyCoach({ ...base, lockAi: true }),
    tidyCoach({ ...base, access: 'paid', lockAi: true }),
    tidyCoach({ ...base, lockPro: true }),
    tidyCoach({ ...base, access: 'paid', lockPro: true }),
  ], [null, null, null, null])
  eq('tidy coach: an import under 15 links, or over 600, shows nothing', [tidyCoach({ ...base, spaces: [{ id: 'x', links: 14 }] }), tidyCoach({ ...base, spaces: [{ id: 'x', links: 601 }] })], [null, null])

  // Who can press Tidy, as the import knows it.
  const know = (p: Partial<Parameters<typeof coachAccess>[0]>) =>
    coachAccess({ proReady: true, state: { kind: 'free', trialUsed: false }, activated: false, freeUsed: false, lockAi: false, lockPro: false, ...p })
  eq('tidy coach: once it is known, the same answer as the Tidy button (tidyAccess)', [
    know({}),
    know({ state: { kind: 'trial', daysLeft: 12 } }),
    know({ freeUsed: true }),
    know({ state: { kind: 'pro' }, activated: true, freeUsed: true }),
    know({ state: { kind: 'pro' }, activated: false }),
    know({ state: { kind: 'paused', reason: 'ended' }, activated: true }),
  ], ['free', 'free', null, 'paid', null, 'free'])
  eq('tidy coach: not known yet while Pro loads, a key has its first check, or the free tidy is unread (the welcome screen)', [
    know({ proReady: false }),
    know({ state: { kind: 'paused', reason: 'checking' } }),
    know({ freeUsed: null }),
    know({ state: { kind: 'trial', daysLeft: 14 }, freeUsed: null }),
  ], [undefined, undefined, undefined, undefined])
  eq('tidy coach: a paid key, or a lock, needs no free tidy read', [
    know({ state: { kind: 'pro' }, activated: true, freeUsed: null }),
    know({ freeUsed: null, lockAi: true }),
    know({ freeUsed: null, lockPro: true }),
    know({ proReady: false, lockAi: true }),
  ], ['paid', null, null, null])

  // What it says, and when.
  eq('tidy coach: the words', [TIDY_COACH.title, coachBody('free'), coachBody('paid'), TIDY_COACH.sort, TIDY_COACH.later], [
    'Want these sorted?',
    'Tidy reads the titles and links in this space and sorts them into stacks. You can undo it. Your first one is free.',
    'Tidy reads the titles and links in this space and sorts them into stacks. You can undo it.',
    'Sort them for me',
    'Not now',
  ])
  eq("tidy coach: it shows after the import's toast lands, and after any rating ask the import brings", [TIDY_COACH_DELAY_MS, TIDY_COACH_DELAY_MS > RATING_WIN_DELAY_MS], [2000, true])
  eq('corner: the coach mark takes its turn like the cards', [
    claimable(null, 'tidyCoach'),
    claimable('whatsNew', 'tidyCoach'),
    claimable('founding', 'tidyCoach'),
    claimable('tidyCoach', 'moment'),
    claimable('tidyCoach', 'tidyCoach'),
  ], [true, false, false, false, true])

  // The rating ask after a tidy that worked.
  const DAY = 86_400_000
  const HOUR = 3_600_000
  const now = 1_800_000_000_000
  const r = { opens: 2, firstSeen: now - 2 * DAY, now, answered: false, links: 30 }
  eq('tidy rating: an applied tidy asks once the install is a day old, at any tab count', [RATING_MILESTONE_DAYS, tidyRatingStep(r), tidyRatingStep({ ...r, opens: 1, firstSeen: now - DAY })], [1, 'ask', 'ask'])
  const early = { ...r, firstSeen: now - 3 * HOUR }
  eq('tidy rating: before day one it is kept, then asks on the first new tab after the one-day mark', [
    tidyRatingStep(early),
    tidyRatingStep({ ...early, now: early.firstSeen + DAY - 1 }),
    tidyRatingStep({ ...early, now: early.firstSeen + DAY }),
  ], ['later', 'later', 'ask'])
  eq('tidy rating: asked once per device, and never if already answered', [tidyRatingStep({ ...r, answered: true }), tidyRatingStep({ ...early, answered: true })], ['drop', 'drop'])
  eq('tidy rating: never under the company rating lock, kept or not', [tidyRatingStep({ ...r, lockRating: true }), tidyRatingStep({ ...early, lockRating: true }), tidyRatingStep({ ...r, lockRating: false })], ['drop', 'drop', 'ask'])
  eq('tidy rating: it needs links on the board, like the other milestones', tidyRatingStep({ ...r, links: 0 }), 'later')
  eq('tidy rating: the same rule as a milestone, which the other triggers keep', [
    shouldAskForRating({ ...r, trigger: 'milestone' }),
    shouldAskForRating({ ...r, trigger: 'win' }),
    shouldAskForRating({ ...r, trigger: 'load' }),
  ], [true, false, false])

  // A late policy (0.9.6): a paint that can't wait uses the lock set kept from the last answer, as
  // { lock } in place of the policy. It reads back as the same locks, and on its own it applies.
  const kept = { ...NO_LOCKS, ai: true, rating: true, importExport: true }
  const back = parseManagedConfig({ lock: parseLocks(JSON.parse(JSON.stringify(kept))) })
  eq('late policy: the kept lock set reads back as the same locks, and a policy of locks alone applies', [back.lock, isEmptyConfig(back), anyLock(back.lock), anyLock(NO_LOCKS)], [kept, false, true, false])

  // The copy rules: plain words, no dashes or dots between them, and no "X, not Y".
  const words = [TIDY_COACH.title, coachBody('free'), coachBody('paid'), TIDY_COACH.sort, TIDY_COACH.later]
  // Em dash, en dash and middle dot, by code point.
  eq('0.9.6 copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('0.9.6 copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.7: import from Arc ----------
import {
  ARC_COPY,
  ARC_EMOJI,
  ARC_FAVORITES_SPACE,
  ARC_PATHS,
  ARC_STACKS,
  ArcFileError,
  arcSummary,
  isArcMarkdown,
  leadingEmoji,
  planArc,
  prettyTitle,
  readArcFile,
  readSidebarFile,
  type ArcNode,
  type ArcPlan,
} from '../src/lib/arcImport'
import { countPlannedStack, withLeadStack, type PlannedFolder, type PlannedStack } from '../src/lib/importPlan'
{
  // A stack as one line: "Title:link,link+Folder[link]".
  const folderLine = (f: PlannedFolder): string => `${f.title}[${[...f.links.map((l) => l.title), ...f.folders.map(folderLine)].join(',')}]`
  const stackLine = (st: PlannedStack) => `${st.title}:${st.links.map((l) => l.title).join(',')}${st.folders?.length ? `+${st.folders.map(folderLine).join(',')}` : ''}`
  const stacksOf = (p: ArcPlan, i = 0) => p.spaces[i].space.stacks.map(stackLine)
  const nodeLine = (n: ArcNode): string => (n.kind === 'link' ? n.title : `${n.title}[${n.children.map(nodeLine).join(',')}]`)
  const threw = (fn: () => unknown): string | null => {
    try {
      fn()
      return null
    } catch (e) {
      return e instanceof ArcFileError ? e.message : `not an ArcFileError: ${String(e)}`
    }
  }

  // The website's sidebar fixture (scripts/seo/test_bm.mjs): a folder, a renamed tab, an unpinned tab.
  const site = { sidebar: { containers: [{ global: {} }, {
    spaces: ['sp1', { id: 'sp1', title: 'Home', newContainerIDs: [{ pinned: {} }, 'pin1', { unpinned: {} }, 'unp1'] }],
    items: ['pin1', { id: 'pin1', childrenIds: ['f1', 't1'] }, 'f1', { id: 'f1', parentID: 'pin1', title: 'Dev', childrenIds: ['t2'], data: { list: {} } },
      't1', { id: 't1', parentID: 'pin1', title: null, data: { tab: { savedTitle: 'Mail', savedURL: 'https://mail.test/' } } },
      't2', { id: 't2', parentID: 'f1', title: 'Renamed', data: { tab: { savedTitle: 'GitHub', savedURL: 'https://github.test/' } } },
      'unp1', { id: 'unp1', childrenIds: ['t3'] }, 't3', { id: 't3', parentID: 'unp1', data: { tab: { savedTitle: 'Today', savedURL: 'https://today.test/' } } }] }] } }
  const siteRead = readArcFile(JSON.stringify(site))
  eq('arc: the sidebar file is read by its content', [siteRead.format, siteRead.spaces.map((s) => s.title), siteRead.favorites], ['sidebar', ['Home'], []])
  eq("arc: pinned tabs and folders keep Arc's order, a renamed tab keeps its name, unpinned tabs stay apart", [siteRead.spaces[0].pinned.map(nodeLine), siteRead.spaces[0].unpinned.map(nodeLine)], [['Dev[Renamed]', 'Mail'], ['Today']])
  const sitePlan = planArc(siteRead)
  eq('arc: loose pinned tabs make the first stack, each folder a stack, unpinned tabs the last', stacksOf(sitePlan), ['Pinned tabs:Mail', 'Dev:Renamed', 'Unpinned tabs:Today'])
  eq('arc: a space with no emoji of its own gets the Arc one', [sitePlan.spaces[0].space.name, sitePlan.spaces[0].space.emoji, sitePlan.spaces[0].links, ARC_EMOJI], ['Home', ARC_EMOJI, 3, '🌈'])

  // A fuller sidebar: Favorites, a Split View inside a folder, a folder in a folder, an Arc note, emoji.
  type Item = Record<string, unknown>
  const tab = (id: string, parentID: string, savedTitle: string, savedURL: string, title: string | null = null): [string, Item] => [id, { id, parentID, title, data: { tab: { savedTitle, savedURL } } }]
  const container = (id: string, childrenIds: string[], extra: Item = {}): [string, Item] => [id, { id, childrenIds, ...extra }]
  const sidebar = (p: { spaces: Item[]; items: Array<[string, Item]>; topApps?: unknown[]; globalTopApps?: unknown[]; noGlobal?: boolean }) => ({
    sidebar: {
      containers: [
        ...(p.noGlobal ? [] : [{ global: p.globalTopApps ? { topAppsContainerIDs: p.globalTopApps } : {} }]),
        { spaces: p.spaces.flatMap((s) => [s.id, s]), items: p.items.flat(), ...(p.topApps ? { topAppsContainerIDs: p.topApps } : {}) },
      ],
    },
  })
  const full = sidebar({
    spaces: [
      { id: 'sp1', title: 'Work', customInfo: { iconType: { emoji_v2: '💼' } }, newContainerIDs: [{ pinned: {} }, 'pin1', { unpinned: {} }, 'unp1'] },
      { id: 'sp2', title: '📚 Reading list', newContainerIDs: [{ pinned: {} }, 'pin2', { unpinned: {} }, 'unp2'] },
      { id: 'sp3', newContainerIDs: [{ pinned: {} }, 'pin3'] },
      { id: 'sp4', title: 'Notes only', containerIDs: [{ pinned: {} }, 'pin4'] },
    ],
    topApps: [{ default: true }, 'fav'],
    items: [
      container('fav', ['f1', 'f2', 'f3']),
      tab('f1', 'fav', 'Gmail', 'https://mail.google.com/'),
      tab('f2', 'fav', 'Calendar', 'https://calendar.google.com/'),
      tab('f3', 'fav', 'Settings', 'chrome://settings/'),
      container('pin1', ['t1', 'dev', 'note', 'empty']),
      tab('t1', 'pin1', 'Linear', 'https://linear.app/'),
      container('dev', ['t2', 'split', 'docs'], { parentID: 'pin1', title: 'Dev', data: { list: {} } }),
      tab('t2', 'dev', 'GitHub', 'https://github.com/', 'Our repo'),
      container('split', ['s1', 's2'], { parentID: 'dev', title: null, data: { splitView: {} } }),
      tab('s1', 'split', 'Vercel', 'https://vercel.com/'),
      tab('s2', 'split', 'MDN', 'https://developer.mozilla.org/'),
      container('docs', ['t3'], { parentID: 'dev', title: 'Docs', data: { list: {} } }),
      tab('t3', 'docs', 'React', 'https://react.dev/'),
      tab('note', 'pin1', 'Plan', 'arc://notes/plan'),
      container('empty', [], { parentID: 'pin1', title: 'Empty', data: { list: {} } }),
      container('unp1', ['t4']),
      tab('t4', 'unp1', 'Hacker News', 'https://news.ycombinator.com/'),
      container('pin2', ['read']),
      container('read', ['t5'], { parentID: 'pin2', title: 'Long reads', data: { list: {} } }),
      tab('t5', 'read', 'Ars Technica', 'https://arstechnica.com/'),
      container('unp2', []),
      container('pin3', ['t6']),
      tab('t6', 'pin3', 'Example', 'https://example.com/'),
      container('pin4', ['t7']),
      tab('t7', 'pin4', 'A note', 'arc://notes/x'),
    ],
  })
  const plan = planArc(readSidebarFile(full))
  eq('arc: every Arc space with a web link becomes a space, in order; one with none is left out', plan.spaces.map((s) => `${s.space.emoji} ${s.space.name}`), ['💼 Work', '📚 Reading list', `${ARC_EMOJI} Space 1`])
  eq('arc: a Split View hands its tabs to its folder, a folder inside a folder stays one, an empty folder goes', stacksOf(plan, 0), ['Pinned tabs:Linear', 'Dev:Our repo,Vercel,MDN+Docs[React]', 'Unpinned tabs:Hacker News'])
  eq('arc: links that are not web pages stay behind, counted', [plan.spaces[0].links, plan.spaces[0].skipped, plan.favoritesSkipped], [6, 1, 1])
  eq('arc: the Favorites row becomes a stack, web links only', [plan.favorites && stackLine(plan.favorites), ARC_STACKS.favorites], ['Favorites:Gmail,Calendar', 'Favorites'])
  eq('arc: an emoji the title starts with is the space emoji; untitled spaces are numbered', [plan.spaces[1].space.name, plan.spaces[1].space.emoji, plan.spaces[2].space.name], ['Reading list', '📚', 'Space 1'])
  eq('arc: the older containerIDs key is read too', readSidebarFile(full).spaces[3].pinned.map(nodeLine), ['A note'])

  // Favorites: on the main container, on the global one (where the website looked), both, a code point emoji.
  const favs = (p: Parameters<typeof sidebar>[0]) => readSidebarFile(sidebar(p)).favorites.map((l) => l.title)
  const favItems: Array<[string, Item]> = [container('fav', ['f1']), tab('f1', 'fav', 'Gmail', 'https://mail.google.com/'), container('fav2', ['f2']), tab('f2', 'fav2', 'Docs', 'https://docs.google.com/')]
  const oneSpace = [{ id: 'sp1', title: 'A', newContainerIDs: [{ pinned: {} }, 'p'] }]
  eq('arc: Favorites are found on the main container and on the global one, each link once', [
    favs({ spaces: oneSpace, items: favItems, topApps: [{ default: true }, 'fav'] }),
    favs({ spaces: oneSpace, items: favItems, globalTopApps: [{ default: true }, 'fav'] }),
    favs({ spaces: oneSpace, items: favItems, topApps: [{ default: true }, 'fav', { custom: {} }, 'fav2'], globalTopApps: ['fav'] }),
  ], [['Gmail'], ['Gmail'], ['Gmail', 'Docs']])
  const onlyFavs = planArc(readSidebarFile(sidebar({ spaces: oneSpace, items: favItems, topApps: ['fav'] })))
  eq('arc: a sidebar of Favorites alone gets a space of its own for them', [onlyFavs.spaces.map((s) => `${s.space.emoji} ${s.space.name}`), stacksOf(onlyFavs), onlyFavs.favorites, ARC_FAVORITES_SPACE.name], [['⭐ Arc favorites'], ['Favorites:Gmail'], null, 'Arc favorites'])
  const iconCode = readSidebarFile(sidebar({ spaces: [{ id: 'sp1', title: 'Home', customInfo: { iconType: { emoji: 0x1f3e0 } }, newContainerIDs: [{ pinned: {} }, 'p'] }], items: [container('p', ['t']), tab('t', 'p', 'X', 'https://x.test/')] }))
  eq('arc: a space icon stored as a code point is read too', iconCode.spaces[0].emoji, '🏠')

  // Files that were written oddly: no childrenIds (parents only), no global container, a loop.
  const parentsOnly = readSidebarFile(sidebar({ noGlobal: true, spaces: oneSpace, items: [['p', { id: 'p' }], tab('a', 'p', 'A', 'https://a.test/'), tab('b', 'p', 'B', 'https://b.test/')] }))
  eq('arc: children found by parentID when a container lists none, and the spaces without a global container', parentsOnly.spaces[0].pinned.map(nodeLine), ['A', 'B'])
  const looped = readSidebarFile(sidebar({ spaces: oneSpace, items: [container('p', ['x']), container('x', ['y', 'l'], { title: 'X' }), container('y', ['x', 'p'], { title: 'Y' }), tab('l', 'x', 'L', 'https://l.test/')] }))
  eq('arc: a file whose folders loop finishes, with each folder once on the way down', looped.spaces[0].pinned.map(nodeLine), ['X[L]'])
  let deep: Array<[string, Item]> = [container('p', ['d0'])]
  for (let i = 0; i < 60; i++) deep.push(container(`d${i}`, [`d${i + 1}`, `l${i}`], { title: `D${i}` }), tab(`l${i}`, `d${i}`, `L${i}`, `https://l${i}.test/`))
  const deepPlan = planArc(readSidebarFile(sidebar({ spaces: oneSpace, items: deep })))
  eq('arc: folders deeper than 40 levels stop there', deepPlan.spaces[0].links, 39)
  deep = []

  // What isn't Arc's says so.
  eq('arc: other files are refused with a sentence', [
    threw(() => readArcFile('{"roots":{"bookmark_bar":{}}}')),
    threw(() => readArcFile('{"sidebar":{"containers":[{"global":{}}]}}')),
    threw(() => readArcFile('{"sidebar":{"containers":[{"glo')),
    threw(() => readArcFile('Just some notes\n')),
    threw(() => readArcFile('# Heading only\n\nSome text\n')),
  ], [ARC_COPY.notSidebar, ARC_COPY.noSpaces, ARC_COPY.brokenJson, ARC_COPY.notArc, ARC_COPY.notArc])
  eq('arc: a byte order mark in front of the sidebar file is fine', readArcFile('﻿' + JSON.stringify(site)).spaces.length, 1)

  // Arc's own export (the website's fixture): spaces as "#", folders as deeper headings, bare links, a mixed Favorites list.
  const arcMd = [
    '# Personal', '', '## Favorites', '- https://mail.google.com/', '- https://calendar.google.com/', '- https://news.ycombinator.com/', '- https://example.com/today-tab', '',
    '## Reading', '- https://arstechnica.com/', '### Long reads', '- https://paulgraham.com/greatwork.html', '', '## Empty folder', '',
    '# Work', '', '## Favorites', '- https://mail.google.com/', '- https://calendar.google.com/', '- https://linear.app/', '', '## Clients', '- https://acme.example/', '',
  ].join('\n')
  const md = readArcFile(arcMd)
  eq('arc md: detected by content, spaces in order', [isArcMarkdown(arcMd), md.format, md.spaces.map((s) => s.title)], [true, 'export', ['Personal', 'Work']])
  eq('arc md: the run of links that opens every Favorites list is the Favorites row, kept once', md.favorites.map((l) => l.url), ['https://mail.google.com/', 'https://calendar.google.com/'])
  const mdPlan = planArc(md)
  eq('arc md: each space keeps its own pinned and open tabs as its first stack; ### nests in ##; an empty folder goes', [stacksOf(mdPlan, 0), stacksOf(mdPlan, 1)], [
    ['Pinned and open tabs:news.ycombinator.com,example.com › today tab', 'Reading:arstechnica.com+Long reads[paulgraham.com › greatwork]'],
    ['Pinned and open tabs:linear.app', 'Clients:acme.example'],
  ])
  eq('arc md: every link once (Favorites not repeated), each with a name', [mdPlan.spaces.reduce((n, s) => n + s.links, 0) + (mdPlan.favorites ? countPlannedStack(mdPlan.favorites) : 0), mdPlan.spaces.every((s) => s.space.stacks.every((st) => st.links.every((l) => !!l.title)))], [8, true])
  eq('arc md: a byte order mark and Windows line endings', planArc(readArcFile('﻿' + arcMd.replace(/\n/g, '\r\n'))).spaces.map((s) => s.links), [4, 2])
  const solo = planArc(readArcFile('# Solo\n## Favorites\n- https://a.test/\n- https://b.test/\n'))
  eq('arc md: a single space keeps its whole list (no second space to compare)', [solo.favorites, stacksOf(solo)], [null, ['Pinned and open tabs:a.test,b.test']])
  const titledMd = planArc(readArcFile('# Mine\n## Favorites\n- [Docs](https://docs.test/)\n- <https://plain.test/>\n# Yours\n## Favorites\n- [Docs](https://docs.test/)\n'))
  eq('arc md: [title](url) and <url> items are read, and titled lists keep their own links', [stacksOf(titledMd, 0), stacksOf(titledMd, 1), titledMd.favorites], [['Pinned and open tabs:Docs,plain.test'], ['Pinned and open tabs:Docs'], null])
  eq('arc md: names from the address', [prettyTitle('https://www.example.com/some-page_name.html'), prettyTitle('https://news.ycombinator.com/'), prettyTitle('not a url')], ['example.com › some page name', 'news.ycombinator.com', 'not a url'])
  const blanks = planArc(readArcFile('# Home\n- https://a.test/\n#\n- https://b.test/\n## \n- https://c.test/\n'))
  eq('arc md: a space heading with no name is numbered, a folder with none is Untitled', [blanks.spaces.map((s) => s.space.name), stacksOf(blanks, 1)], [['Home', 'Space 1'], ['Pinned and open tabs:b.test', 'Untitled:c.test']])

  // Favorites go first in the first space copied in; the panel's line says where.
  const two = [{ name: 'A', emoji: '🅰️', stacks: [{ title: 'S', links: [] }] }, { name: 'B', emoji: '🅱️', stacks: [] }]
  const lead: PlannedStack = { title: 'Favorites', links: [{ title: 'G', url: 'https://g.test/' }] }
  eq('arc: the Favorites stack goes first in the first space, and nowhere else', withLeadStack(two, lead).map((s) => s.stacks.map((st) => st.title)), [['Favorites', 'S'], []])
  eq('arc: with no Favorites, or no spaces, nothing changes', [withLeadStack(two, null), withLeadStack([], lead)], [two, []])
  eq('arc: what the panel says', [
    arcSummary({ spaces: 0, stacks: 0, folders: 0, favorites: 2, firstSpace: null, skipped: 0 }),
    arcSummary({ spaces: 1, stacks: 3, folders: 0, favorites: 0, firstSpace: 'Work', skipped: 0 }),
    arcSummary({ spaces: 2, stacks: 5, folders: 1, favorites: 2, firstSpace: 'Work', skipped: 1 }),
    arcSummary({ spaces: 3, stacks: 9, folders: 2, favorites: 0, firstSpace: 'Home', skipped: 3 }),
  ], [
    'Tick a space to copy it in.',
    'A new space with 3 stacks.',
    "2 new spaces with 5 stacks, and 1 folder inside them. Your Favorites row (2 links) becomes the first stack in Work. 1 link that isn't a web page stays behind.",
    "3 new spaces with 9 stacks, and 2 folders inside them. 3 links that aren't web pages stay behind.",
  ])
  eq('arc: the help shows where Arc keeps the file', [ARC_PATHS.windows, ARC_PATHS.mac], ['%LOCALAPPDATA%\\Packages\\TheBrowserCompany.Arc_*\\LocalCache\\Local\\Arc\\StorableSidebar.json', '~/Library/Application Support/Arc/StorableSidebar.json'])
  eq('arc: leading emoji', [leadingEmoji('💼 Work'), leadingEmoji('Work'), leadingEmoji('1 Work'), leadingEmoji('👨‍👩‍👧 Family')], ['💼', null, null, '👨‍👩‍👧'])

  // A file in the layout Arc writes (no real file was available, 16 Nov): sidebar.containers pairs a
  // { global } key with the container holding spaces, items and topAppsContainerIDs, then Little Arc
  // pairs; ids alternate with objects; spaces carry newContainerIDs (object markers) and the older
  // containerIDs (string markers), or only the older one; Favorites per profile on the main container.
  const t = (id: string, parentID: string, savedTitle: string, savedURL: string, title: string | null = null): [string, Item] => [id, { id, parentID, title, childrenIds: [], createdAt: 790000000, originatingDevice: 'D', data: { tab: { savedTitle, savedURL } } }]
  const box = (id: string, childrenIds: string[], extra: Item = {}): [string, Item] => [id, { id, parentID: null, title: null, childrenIds, ...extra }]
  const profile1 = { custom: { _0: { directoryBasename: 'Profile 1', machineID: 'M' } } }
  const layout = {
    sidebarSyncState: {},
    version: 1,
    sidebar: {
      containers: [
        { global: {} },
        {
          spaces: [
            'S1', { id: 'S1', title: 'Work', profile: { default: true }, customInfo: { iconType: { emoji_v2: '💼' } }, containerIDs: ['pinned', 'P1', 'unpinned', 'U1'], newContainerIDs: [{ pinned: {} }, 'P1', { unpinned: { _0: { shared: {} } } }, 'U1'] },
            'S2', { id: 'S2', title: 'Personal', profile: profile1, customInfo: { iconType: { icon: 'planet' } }, containerIDs: ['pinned', 'P2', 'unpinned', 'U2'] },
            'S3', { id: 'S3', title: 'Reading', customInfo: { iconType: { emoji: 128218 } }, newContainerIDs: [{ pinned: {} }, 'P3'] },
          ],
          topAppsContainerIDs: [{ default: true }, 'TA1', profile1, 'TA2'],
          items: [
            box('TA1', ['F1', 'F2'], { data: { itemContainer: { containerType: { topApps: { _0: { default: true } } } } } }),
            t('F1', 'TA1', 'Mail', 'https://mail.example.com/'),
            t('F2', 'TA1', 'Calendar', 'https://calendar.example.com/'),
            box('TA2', ['F3']),
            t('F3', 'TA2', 'Music', 'https://music.example.com/'),
            box('P1', ['T1', 'L1', 'SV1', 'E1'], { data: { itemContainer: { containerType: { spaceItems: { _0: 'S1' } } } } }),
            t('T1', 'P1', 'Issue tracker | Example', 'https://tracker.example.com/', 'Tracker'),
            box('L1', ['T2', 'L2'], { parentID: 'P1', title: 'Projects', data: { list: {} } }),
            t('T2', 'L1', 'Spec', 'https://docs.example.com/spec'),
            box('L2', ['T3'], { parentID: 'L1', title: 'Archive', data: { list: {} } }),
            t('T3', 'L2', 'Old notes', 'https://old.example.com/'),
            box('SV1', ['T4', 'T5'], { parentID: 'P1', title: 'Compare', data: { splitView: { layout: 'horizontal' } } }),
            t('T4', 'SV1', 'Left', 'https://left.example.com/'),
            t('T5', 'SV1', 'Right', 'https://right.example.com/'),
            box('E1', [], { parentID: 'P1', title: 'Board', data: { easel: { easelID: 'X' } } }),
            box('U1', ['T6', 'N1']),
            t('T6', 'U1', 'News', 'https://news.example.com/'),
            t('N1', 'U1', 'A note', 'arc://notes/abc'),
            box('P2', ['LF']),
            box('LF', ['T7'], { parentID: 'P2', title: 'PRs', data: { list: { automaticLiveFolderData: { source: 'github' } } } }),
            t('T7', 'LF', 'PR 1', 'https://git.example.com/pr/1'),
            box('U2', []),
            box('P3', ['T8']),
            t('T8', 'P3', 'Long read', 'https://read.example.com/'),
          ].flat(),
        },
        { littleBrowser: { _0: 'little-1' } },
        { spaces: ['LS', { id: 'LS', title: 'Little', newContainerIDs: [{ unpinned: {} }, 'LU'] }], items: [box('LU', ['LT']), t('LT', 'LU', 'Little', 'https://little.example.com/')].flat(), topAppsContainerIDs: [] },
      ],
    },
    firebaseSyncState: {},
  }
  const real = planArc(readArcFile(JSON.stringify(layout)))
  eq('arc layout: the spaces with their emoji from emoji_v2, a named icon and a code point; Little Arc stays out', real.spaces.map((s) => `${s.space.emoji} ${s.space.name}`), ['💼 Work', '🪐 Personal', '📚 Reading'])
  eq('arc layout: a renamed tab keeps its name, a named Split View joins its folder, an easel and an Arc note stay out', [stacksOf(real, 0), real.spaces[0].links, real.spaces[0].skipped], [
    ['Pinned tabs:Tracker,Left,Right', 'Projects:Spec+Archive[Old notes]', 'Unpinned tabs:News'],
    6,
    1,
  ])
  eq('arc layout: a space with only the older containerIDs comes in, a live folder as the links it holds', stacksOf(real, 1), ['PRs:PR 1'])
  eq("arc layout: Favorites from every profile, read off the main container", real.favorites && stackLine(real.favorites), 'Favorites:Mail,Calendar,Music')
  eq('arc layout: container markers as objects or strings, newContainerIDs first', [
    readSidebarFile(sidebar({ spaces: [{ id: 's', containerIDs: ['pinned', 'old'], newContainerIDs: [{ pinned: {} }, 'new'] }], items: [box('new', ['a']), t('a', 'new', 'New', 'https://new.test/'), box('old', ['b']), t('b', 'old', 'Old', 'https://old.test/')] })).spaces[0].pinned.map(nodeLine),
    readSidebarFile(sidebar({ spaces: [{ id: 's', containerIDs: ['unpinned', 'u', 'pinned', 'p'] }], items: [box('p', ['a']), t('a', 'p', 'P', 'https://p.test/'), box('u', ['b']), t('b', 'u', 'U', 'https://u.test/')] })).spaces.map((s) => [s.pinned.map(nodeLine), s.unpinned.map(nodeLine)]),
  ], [['New'], [[['P'], ['U']]]])

  // The copy rules: no dashes or dots between words, and no "X, not Y".
  const words = [...Object.values(ARC_COPY), arcSummary({ spaces: 2, stacks: 5, folders: 1, favorites: 2, firstSpace: 'Work', skipped: 2 }), ...Object.values(ARC_STACKS), ARC_FAVORITES_SPACE.name]
  eq('0.9.7 arc copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('0.9.7 arc copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.7: web search from the board, and the board's search bar ----------
import { WEB_SEARCH_COPY, fallbackSearchUrl, searchEnter, webRowDisposition, webRowLabel, webSearchText } from '../src/lib/webSearch'
import { SEARCH_BAR_VERSION, settingsAfterUpdate } from '../src/lib/appearance'
import { enterHit, isCloseMatch } from '../src/lib/search'
{
  const none = { ctrlKey: false, metaKey: false, shiftKey: false }
  const ctrl = { ...none, ctrlKey: true }
  const cmd = { ...none, metaKey: true }
  const hit = { url: 'https://github.com/' }
  eq('web search: with a bookmark hit, Enter still opens it, Ctrl/Cmd+Enter in a background tab, Shift in front', [
    searchEnter(hit, 'git', none),
    searchEnter(hit, 'git', ctrl),
    searchEnter(hit, 'git', { ...cmd, shiftKey: true }),
  ], [
    { kind: 'link', url: 'https://github.com/', newTab: false, active: false },
    { kind: 'link', url: 'https://github.com/', newTab: true, active: false },
    { kind: 'link', url: 'https://github.com/', newTab: true, active: true },
  ])
  eq('web search: with no hit, Enter searches the web here, Ctrl/Cmd+Enter in a new tab', [
    searchEnter(null, '  how tall is   everest ', none),
    searchEnter(null, 'everest', ctrl),
    searchEnter(null, 'everest', cmd),
  ], [
    { kind: 'web', text: 'how tall is everest', disposition: 'CURRENT_TAB' },
    { kind: 'web', text: 'everest', disposition: 'NEW_TAB' },
    { kind: 'web', text: 'everest', disposition: 'NEW_TAB' },
  ])
  eq('web search: nothing typed, nothing searched', [searchEnter(null, '', none), searchEnter(null, '   ', ctrl), webSearchText(' \n ')], [null, null, ''])
  // Enter opens a link only on a close match (0.9.7 follow-up): every typed word at the start of a word
  // in its title, at the start of a label in its hostname, or (3+ characters) anywhere in its hostname.
  const stack = (id: string, title: string, links: Array<[string, string, string]>) => ({ id, title, parentSpaceId: 'S', bookmarks: links.map(([bid, t, url]) => ({ id: bid, title: t, url, parentStackId: id })) })
  const board: SaveTree = {
    rootId: 'R',
    spaces: [{
      id: 'S', rawTitle: '🧪 Test', name: 'Test', emoji: '🧪',
      stacks: [
        stack('K1', 'Inbox', [['B1', 'Gmail', 'https://mail.google.com/mail/u/0/']]),
        stack('K2', 'Code', [['B2', 'GitHub', 'https://github.com/']]),
        stack('K3', 'Files', [['B3', 'Google Drive', 'https://drive.google.com/drive/my-drive']]),
        stack('K4', 'Japan', [['B4', 'Kyoto ryokan', 'https://www.ryokan.example/kyoto']]),
        stack('K5', 'Work', [['B5', 'File', 'https://www.figma.com/design/abc/File']]),
      ],
    }],
  } as unknown as SaveTree
  const listed = (q: string) => searchTree(board, q).flatMap((g) => g.hits.map((b) => b.id))
  const enter = (q: string) => {
    const a = searchEnter(enterHit(board, q), q, none)
    return a?.kind === 'link' ? a.url : a?.kind ?? null
  }
  eq('close match: "ai" lists Gmail (mid-word) but Enter searches the web', [listed('ai'), enter('ai')], [['B1'], 'web'])
  eq('close match: "git" (start of the title and of github.com) and "hub" (3+ letters in github.com) open GitHub', [enter('git'), enter('hub')], ['https://github.com/', 'https://github.com/'])
  eq('close match: "mail" (a label of mail.google.com) opens Gmail; "drive" opens the link titled Google Drive', [enter('mail'), enter('drive'), enter('google drive')], ['https://mail.google.com/mail/u/0/', 'https://drive.google.com/drive/my-drive', 'https://drive.google.com/drive/my-drive'])
  eq('close match: "japan" lists the Japan stack but matches only its name, so Enter searches the web', [listed('japan'), enter('japan')], [['B4'], 'web'])
  eq('close match: "design" is only in the path, so Enter searches the web', [listed('design'), enter('design')], [['B5'], 'web'])
  eq('close match: "how tall is everest" lists nothing and searches the web', [listed('how tall is everest'), enter('how tall is everest')], [[], 'web'])
  eq('close match: every word must be close; 2-letter words only at the start of a host label', [
    isCloseMatch({ title: 'GitHub', url: 'https://github.com/' }, 'git japan'),
    isCloseMatch({ title: 'Docs', url: 'https://gi.example/' }, 'gi'),
    isCloseMatch({ title: 'Docs', url: 'https://example.gi.com/' }, 'gi'),
    isCloseMatch({ title: 'Docs', url: 'https://agi.example/' }, 'gi'),
    isCloseMatch({ title: 'Docs', url: 'not a url' }, 'docs'),
  ], [false, true, true, false, true])
  eq('close match: Ctrl+Enter opens the close match in a background tab, or searches the web in a new tab', [
    searchEnter(enterHit(board, 'git'), 'git', ctrl),
    searchEnter(enterHit(board, 'ai'), 'ai', ctrl),
  ], [{ kind: 'link', url: 'https://github.com/', newTab: true, active: false }, { kind: 'web', text: 'ai', disposition: 'NEW_TAB' }])
  eq('web search: the row says what it searches', webRowLabel('  cheap   flights '), 'Search the web for “cheap flights”')
  eq('web search: a click on the row searches here, Ctrl/Cmd or a middle click in a new tab', [
    webRowDisposition({ ctrlKey: false, metaKey: false, button: 0 }),
    webRowDisposition({ ctrlKey: true, metaKey: false, button: 0 }),
    webRowDisposition({ ctrlKey: false, metaKey: true }),
    webRowDisposition({ ctrlKey: false, metaKey: false, button: 1 }),
  ], ['CURRENT_TAB', 'NEW_TAB', 'NEW_TAB', 'NEW_TAB'])
  eq('web search: outside the extension, a Google search by address', fallbackSearchUrl(' a&b  c '), 'https://www.google.com/search?q=a%26b%20c')

  // The search bar on the board: on for new installs, off for boards from before 0.9.7, as 0.8.0 did Packed.
  eq('search bar: on by default; a saved choice survives storage, anything else reads as the default', [
    DEFAULT_APPEARANCE.searchBar,
    parseAppearance(undefined).searchBar,
    parseAppearance({ searchBar: false }).searchBar,
    parseAppearance({ searchBar: 'no' }).searchBar,
    SEARCH_BAR_VERSION,
  ], [true, true, false, true, '0.9.7'])
  const old096 = { mode: 'dark', palette: 'nord', density: 'compact', layout: 'packed', bg: { kind: 'solid', gradient: 1, dim: 35, blur: 0, imageRev: 0 } }
  eq('search bar: settings saved before 0.9.7 come back with it off; nothing saved is a new board, with it on; a pick stands', [
    parseSavedAppearance(old096).searchBar,
    parseSavedAppearance(old096).layout,
    parseSavedAppearance(undefined).searchBar,
    parseSavedAppearance({ ...old096, searchBar: true }).searchBar,
    parseSavedAppearance({ layout: 'rows', searchBar: true }).layout,
  ], [false, 'packed', true, true, 'rows'])
  const mirror096 = JSON.stringify({ ...bootMirror(parseAppearance(old096)), settings: old096 })
  eq('search bar: a boot copy from 0.9.6 opens without it from the first frame, no copy opens with it', [settingsFromMirror(mirror096).searchBar, settingsFromMirror(mirror096).layout, settingsFromMirror(null).searchBar], [false, 'packed', true])
  eq('search bar: an update from 0.8.0 on writes it off into the saved settings, never over a pick', [
    settingsAfterUpdate(undefined, { beforeRows: false, beforeSearchBar: true }),
    settingsAfterUpdate(old096, { beforeRows: false, beforeSearchBar: true }),
    settingsAfterUpdate({ ...old096, searchBar: true }, { beforeRows: false, beforeSearchBar: true }),
    settingsAfterUpdate(old096, { beforeRows: false, beforeSearchBar: false }),
  ], [{ layout: 'packed', searchBar: false }, { ...old096, searchBar: false }, null, null])
  const old070 = { mode: 'dark', palette: 'nord' }
  eq('search bar: an update from before 0.8.0 writes Rows and the bar off in one go, a picked layout kept', [
    settingsAfterUpdate(undefined, { beforeRows: true, beforeSearchBar: true }),
    settingsAfterUpdate(old070, { beforeRows: true, beforeSearchBar: true }),
    settingsAfterUpdate({ ...old070, layout: 'packed' }, { beforeRows: true, beforeSearchBar: true }),
  ], [{ layout: 'rows', searchBar: false }, { ...old070, layout: 'rows', searchBar: false }, { ...old070, layout: 'packed', searchBar: false }])
  const readBack = (saved: unknown, beforeRows: boolean) => {
    const a = parseSavedAppearance(settingsAfterUpdate(saved, { beforeRows, beforeSearchBar: true }))
    return `${a.layout}/${a.searchBar}`
  }
  eq('search bar: what the update writes reads back as the board had it, minus the bar', [readBack(undefined, false), readBack(undefined, true), readBack(old096, false), readBack(old070, true)], ['packed/false', 'rows/false', 'packed/false', 'rows/false'])
  eq('search bar: rides along in the boot copy, and merging another setting keeps it', [
    settingsFromMirror(JSON.stringify(bootMirror(parseAppearance({ layout: 'packed', searchBar: false })))).searchBar,
    mergeAppearance(parseAppearance({ searchBar: false }), { density: 'compact' }).searchBar,
    mergeAppearance(parseAppearance({ searchBar: false }), { searchBar: true }).searchBar,
  ], [false, false, true])

  const words = [WEB_SEARCH_COPY.engine, WEB_SEARCH_COPY.placeholder, WEB_SEARCH_COPY.setting, WEB_SEARCH_COPY.noMatch('Ctrl+'), WEB_SEARCH_COPY.linkHeader('3 links', 'Ctrl+'), WEB_SEARCH_COPY.webHeader('3 links', 'Ctrl+'), webRowLabel('x')]
  eq('search header: Ctrl+Enter opens a new tab, or in the background when links open in a new tab anyway', [WEB_SEARCH_COPY.linkHeader('3 links', 'Ctrl+'), WEB_SEARCH_COPY.linkHeader('3 links', 'Ctrl+', true)], [
    '3 links. Enter opens the link marked ↵, Ctrl+Enter opens it in a new tab, Esc clears.',
    '3 links. Enter opens the link marked ↵, Ctrl+Enter opens it in the background, Esc clears.',
  ])
  eq('0.9.7 web copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('0.9.7 web copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.7: the what's-new note ----------
import { WHATS_NEW_097, whatsNew097 } from '../src/lib/whatsNewPlan'
{
  const base = { early: false, shows070: -1, updated080: false, shows080: 0 }
  eq("what's new 0.9.7: an update from before 0.9.7 shows it; without the update mark (a fresh install) nothing", [
    pickWhatsNew({ ...base, updated097: true, shows097: 0 }),
    pickWhatsNew({ ...base }),
    pickWhatsNew({ ...base, updated097: false, shows097: 0 }),
  ], ['097', null, null])
  eq("what's new 0.9.7: on at most three new tabs, and gone once answered", [
    pickWhatsNew({ ...base, updated097: true, shows097: 2 }),
    pickWhatsNew({ ...base, updated097: true, shows097: 3 }),
    pickWhatsNew({ ...base, updated097: true, shows097: -1 }),
  ], ['097', null, null])
  eq("what's new 0.9.7: it takes the place of the 0.9.0 and 0.8.0 notes; the 0.7.0 Pro note still goes first", [
    pickWhatsNew({ ...base, updated080: true, updated090: true, shows090: 0, updated097: true, shows097: 0 }),
    pickWhatsNew({ ...base, updated080: true, updated090: true, shows090: 0, updated097: true, shows097: -1 }),
    pickWhatsNew({ ...base, early: true, shows070: 0, updated097: true, shows097: 0 }),
    pickWhatsNew({ ...base, updated090: true, shows090: 0 }),
  ], ['097', null, '070', '090'])
  eq("what's new 0.9.7: the copy, word for word", Object.values(WHATS_NEW_097), [
    'New in 0.9.7',
    'Search the web from Stackboard: when no link matches, Enter searches with your default search engine.',
    'Want a search bar across the top of your board?',
    'Show the search bar',
    'Moving from Arc? Settings > Copy from Arc brings your spaces over.',
    'Got it',
  ])
  eq("what's new 0.9.7: the search bar line only while the bar is off; the Arc line not under the company's import lock", [
    whatsNew097({ searchBarOn: false, lockImportExport: false }),
    whatsNew097({ searchBarOn: true, lockImportExport: false }),
    whatsNew097({ searchBarOn: false, lockImportExport: true }),
  ], [{ bar: true, arc: true }, { bar: false, arc: true }, { bar: true, arc: false }])
  const words = Object.values(WHATS_NEW_097) as string[]
  eq("0.9.7 note copy: no em dashes or middle dots", words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('0.9.7 note copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.15: Settings > New tab (newTabPlan.ts) and the what's-new note ----------
import { DEFAULT_TITLE, NEW_TAB_MIRROR, TITLE_MAX, cleanTitle, copyOf, linksOn, pageTitle, settingsFromCopy, titleFrom } from '../src/lib/newTabPlan'
import { WHATS_NEW_0915, whatsNew0915 } from '../src/lib/whatsNewPlan'
{
  eq('new tab: links open in a new tab only when switched on', [linksOn(undefined), linksOn({}), linksOn({ on: 'yes' }), linksOn({ on: true })], [false, false, false, true])
  eq('tab title: one line, trimmed, whole characters, at most TITLE_MAX', [
    cleanTitle('  My \n  board  '),
    cleanTitle('   '),
    [...cleanTitle('🧭'.repeat(80))].length,
    cleanTitle('a'.repeat(TITLE_MAX - 1) + ' b'),
  ], ['My board', '', TITLE_MAX, 'a'.repeat(TITLE_MAX - 1)])
  eq('tab title: read back from sync, anything unexpected counts as none', [titleFrom({ text: ' Work ' }), titleFrom({ text: 7 }), titleFrom('Work'), titleFrom(undefined)], ['Work', '', '', ''])
  eq('tab title: empty is the title as it was', [pageTitle(''), pageTitle('Work'), DEFAULT_TITLE], ['Stackboard', 'Work', 'Stackboard'])
  eq('new tab: the localStorage copy round-trips, and the defaults leave none', [
    settingsFromCopy(copyOf({ linksInNewTab: true, title: 'Work' })),
    settingsFromCopy(copyOf({ linksInNewTab: false, title: 'Work' })),
    copyOf({ linksInNewTab: false, title: '' }),
    settingsFromCopy(null),
    settingsFromCopy('{broken'),
    settingsFromCopy('"text"'),
  ], [{ linksInNewTab: true, title: 'Work' }, { linksInNewTab: false, title: 'Work' }, null, { linksInNewTab: false, title: '' }, { linksInNewTab: false, title: '' }, { linksInNewTab: false, title: '' }])
  eq('new tab: the copy is where theme-boot.js reads the title', NEW_TAB_MIRROR, 'stackable:newTab')

  const base = { early: false, shows070: -1, updated080: false, shows080: 0 }
  eq("what's new 0.9.15: after an update, three new tabs at most, gone once answered; nothing without the mark", [
    pickWhatsNew({ ...base, updated0915: true, shows0915: 0 }),
    pickWhatsNew({ ...base, updated0915: true, shows0915: 3 }),
    pickWhatsNew({ ...base, updated0915: true, shows0915: -1 }),
    pickWhatsNew({ ...base }),
  ], ['0915', null, null, null])
  eq("what's new 0.9.15: it takes the place of the older notes; the 0.7.0 Pro note still goes first", [
    pickWhatsNew({ ...base, updated080: true, updated090: true, updated097: true, shows097: 0, updated0915: true, shows0915: 0 }),
    pickWhatsNew({ ...base, updated080: true, updated090: true, updated097: true, shows097: 0, updated0915: true, shows0915: -1 }),
    pickWhatsNew({ ...base, early: true, shows070: 0, updated0915: true, shows0915: 0 }),
  ], ['0915', null, '070'])
  // R1-1: the note waits for a board and for the first week to pass; meanwhile the picks are 0.9.14's.
  const now = Date.UTC(2026, 11, 23)
  const DAY = 86400000
  const note = { ...base, updated0915: true, shows0915: 0, now }
  eq("what's new 0.9.15: waits on the welcome and reveal screens, and through the first 7 days; an unknown install date counts as old", [
    pickWhatsNew({ ...note, welcoming: true, installed: now - 40 * DAY }),
    pickWhatsNew({ ...note, installed: now }),
    pickWhatsNew({ ...note, installed: now - 7 * DAY + 1 }),
    pickWhatsNew({ ...note, installed: now - 7 * DAY }),
    pickWhatsNew({ ...note, installed: 0 }),
    pickWhatsNew({ ...note, installed: undefined }),
  ], [null, null, null, '0915', '0915', '0915'])
  eq("what's new 0.9.15: while it waits, the older notes come as they did in 0.9.14", [
    pickWhatsNew({ ...note, welcoming: true, updated097: true, shows097: 0 }),
    pickWhatsNew({ ...note, installed: now - DAY, early: true, shows070: 0 }),
    pickWhatsNew({ ...note, installed: now - DAY, updated080: true, updated090: true, shows090: 1 }),
  ], ['097', '070', '090'])
  eq("what's new 0.9.15: no share line under the company's import and export lock", [whatsNew0915({ lockImportExport: false }).length, whatsNew0915({ lockImportExport: true })], [2, [WHATS_NEW_0915.newTab]])
  const words = Object.values(WHATS_NEW_0915) as string[]
  eq('0.9.15 note copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('0.9.15 note copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.16: addresses that aren't web pages (linkUrl.ts) and the what's-new note ----------
import { needsTabsApi, normalizeLinkUrl } from '../src/lib/linkUrl'
import { WHATS_NEW_0916, whatsNew0916 } from '../src/lib/whatsNewPlan'
{
  const kept = ['https://a.com', 'HTTP://a.com', 'chrome://version/', 'edge://settings/', 'brave://rewards', 'file:///C:/x.pdf', 'obsidian://open?vault=x', 'about:blank', 'mailto:a@b.com', 'javascript:void(0)', 'view-source:https://a.com/']
  eq('link address: one with a scheme of its own is saved as typed', kept.map(normalizeLinkUrl), kept)
  eq('link address: anything else gets https://', ['example.com', ' example.com/a?b=c:d ', 'localhost:3000', 'example.com:8080/x', '192.168.1.1:80', 'intranet', ''].map(normalizeLinkUrl), ['https://example.com', 'https://example.com/a?b=c:d', 'https://localhost:3000', 'https://example.com:8080/x', 'https://192.168.1.1:80', 'https://intranet', ''])
  eq("link address: the browser's own pages and files open through the tabs API, web pages and apps as links", ['chrome://version/', 'edge://settings/', 'file:///C:/x.pdf', 'About:version', 'https://a.com', 'http://edge.com', 'mailto:a@b.com', 'obsidian://open'].map((u) => needsTabsApi(u, false)), [true, true, true, true, false, false, false, false])
  eq('link address: in Firefox every link stays a plain link', needsTabsApi('file:///C:/x.pdf', true), false)

  const now = Date.UTC(2026, 11, 30)
  const base = { early: false, shows070: -1, updated080: false, shows080: 0, now, installed: now - 40 * 86400000, updated0916: true, shows0916: 0, hasTodo: true }
  eq("what's new 0.9.16: for boards with a to-do list, three new tabs at most, gone once answered, never in the first week", [
    pickWhatsNew(base),
    pickWhatsNew({ ...base, hasTodo: false }),
    pickWhatsNew({ ...base, shows0916: 3 }),
    pickWhatsNew({ ...base, shows0916: -1 }),
    pickWhatsNew({ ...base, updated0916: false }),
    pickWhatsNew({ ...base, installed: now - 86400000 }),
    pickWhatsNew({ ...base, welcoming: true }),
  ], ['0916', null, null, null, null, null, null])
  eq("what's new 0.9.16: a pending 0.9.15 note still reaches a board with no to-do list, and goes with this one on a board that has one", [
    pickWhatsNew({ ...base, hasTodo: false, updated0915: true, shows0915: 0 }),
    pickWhatsNew({ ...base, updated0915: true, shows0915: 0 }),
    pickWhatsNew({ ...base, shows0916: -1, updated0915: true, shows0915: -1 }),
    pickWhatsNew({ ...base, early: true, shows070: 0 }),
  ], ['0915', '0916', null, '070'])
  eq("what's new 0.9.16: one line, plus the 0.9.15 ones when that note was missed", [
    whatsNew0916({ missed0915: false, lockImportExport: false }),
    whatsNew0916({ missed0915: true, lockImportExport: false }).length,
    whatsNew0916({ missed0915: true, lockImportExport: true }),
  ], [[WHATS_NEW_0916.drag, WHATS_NEW_0916.race], 4, [WHATS_NEW_0916.drag, WHATS_NEW_0916.race, WHATS_NEW_0915.newTab]])
  eq('0.9.16 note copy: no em dashes, middle dots or contrasts', (Object.values(WHATS_NEW_0916) as string[]).filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c))) || /, not |\bnot just\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.9: the first-run reveal (revealPlan.ts) ----------
{
  const DAY = 86400000
  const now = Date.UTC(2026, 10, 22)
  eq('reveal: due for a week after the install, never for a missing or future mark', [
    revealDue(undefined, now),
    revealDue(now, now),
    revealDue(now - 6 * DAY, now),
    revealDue(now - 8 * DAY, now),
    revealDue(now + DAY, now),
    revealDue('junk', now),
  ], [false, true, true, false, false, false])

  const src = (id: string, kind: 'bar' | 'other' | 'mobile' | 'folder' | 'arc', links: number) =>
    ({ id, kind, label: id, plan: { links, space: { name: id, emoji: '', stacks: [] } } })
  eq('reveal: the bookmarks bar when it has links, else the folder with the most; Arc files never', [
    pickRevealSource([src('other', 'other', 40), src('bar', 'bar', 5)])?.id,
    pickRevealSource([src('other', 'other', 40), src('mobile', 'mobile', 90)])?.id,
    pickRevealSource([src('arc', 'arc', 500), src('other', 'other', 2)])?.id,
    pickRevealSource([src('bar', 'bar', 0)]),
    pickRevealSource([]),
  ], ['bar', 'mobile', 'other', null, null])

  eq('reveal: stack icons where the name makes one obvious, nothing for a guess', [
    'Recipes', 'Japan trip', 'Summer travel', 'Read later', 'Work', 'Workout plan', 'Shopping', 'Class notes',
    'Dev tools', 'Job hunt', 'Q4 planning', 'Bookmarks', 'Misc',
  ].map(stackEmoji), ['🍳', '🗾', '✈️', '📚', '💼', '💪', '🛍️', '🎓', '💻', '🧭', null, null, null])

  const bar = {
    name: 'Bookmarks bar',
    emoji: '⭐',
    stacks: [
      { title: 'On the bar', links: [{ title: 'Gmail', url: 'https://mail.google.com/' }] },
      { title: 'Recipes', links: [] },
      { title: '📚 Reading', links: [] },
      { title: 'Q4 planning', links: [] },
    ],
  }
  const dressed = decorateForReveal(bar, 'bar')
  eq('reveal: the space is Home; loose links on the bar are a starred stack; an existing icon stays', [
    dressed.name, dressed.emoji, dressed.stacks.map((s) => s.title),
  ], [REVEAL_SPACE.name, REVEAL_SPACE.emoji, ['⭐ On the bar', '🍳 Recipes', '📚 Reading', 'Q4 planning']])
  eq('reveal: loose links elsewhere become a link stack', decorateForReveal({ ...bar, stacks: [{ title: 'Links', links: [] }] }, 'other').stacks[0].title, '🔗 Links')
  eq('reveal: decorating leaves the plan it was given alone', bar.stacks[1].title, 'Recipes')

  const link = (i: number) => ({ title: `L${i}`, url: `https://example.com/${i}` })
  const big = {
    name: 'x',
    emoji: '',
    stacks: Array.from({ length: 10 }, (_, s) => ({
      title: `S${s}`,
      links: Array.from({ length: s === 0 ? 9 : 2 }, (_, i) => link(i)),
      ...(s === 1 ? { folders: [{ title: 'F', links: [link(7), link(8)], folders: [{ title: 'G', links: [link(9)], folders: [] }] }] } : {}),
    })),
  }
  const pv = previewOf(big)
  eq('reveal preview: 8 stacks of 6 links at most, the rest counted, links in folders included', [
    pv.stacks.length,
    pv.moreStacks,
    pv.stacks[0].links.length,
    pv.stacks[0].more,
    pv.stacks[1].links.map((l) => l.title),
    pv.stacks[1].more,
  ], [8, 2, 6, 3, ['L0', 'L1', 'L7', 'L8', 'L9'], 0])

  eq('reveal: the open-tabs line', [tabsLine(1, 1), tabsLine(23, 1), tabsLine(23, 2)], [
    'You have 1 tab open.', 'You have 23 tabs open.', 'You have 23 tabs open in 2 windows.',
  ])
  eq('reveal: every look is a palette version that exists', REVEAL_LOOKS.filter((l) => {
    const only = onlyScheme(l.palette)
    return only !== null && only !== l.scheme
  }).map((l) => l.name), [])
  eq('reveal: the made-from line names the bar plainly and any other folder by name', [
    REVEAL_COPY.made('Bookmarks bar', 41, 6),
    REVEAL_COPY.made('Other bookmarks', 1, 1),
  ], [
    'Made from your bookmarks bar: 41 links in 6 stacks. Your originals stay where they are.',
    'Made from your “Other bookmarks” folder: 1 link in 1 stack. Your originals stay where they are.',
  ])
  eq('reveal: Firefox\'s toolbar and Edge\'s bar are named plainly too, and a folder called "constructor" is a folder', ['Bookmarks Toolbar', 'Favorites bar', 'constructor'].map((l) => REVEAL_COPY.made(l, 5, 2).split(':')[0]), [
    'Made from your bookmarks toolbar',
    'Made from your favorites bar',
    'Made from your “constructor” folder',
  ])
  eq('reveal (0.9.11): a source under 5 links is too thin for a reveal; 5 is enough; nothing is not', [
    REVEAL_MIN_LINKS,
    revealWorthIt(src('bar', 'bar', 4)),
    revealWorthIt(src('bar', 'bar', 5)),
    revealWorthIt(src('other', 'other', 400)),
    revealWorthIt(null),
  ], [5, false, true, true, false])
  eq('reveal (0.9.11): bar ok keeps the bar; a thin bar gives way to a big folder; both thin means no reveal', [
    pickRevealSource([src('other', 'other', 40), src('bar', 'bar', 6)])?.id,
    revealWorthIt(pickRevealSource([src('other', 'other', 40), src('bar', 'bar', 6)])),
    pickRevealSource([src('other', 'other', 40), src('bar', 'bar', 3)])?.id,
    revealWorthIt(pickRevealSource([src('other', 'other', 40), src('bar', 'bar', 3)])),
    pickRevealSource([src('other', 'other', 5), src('bar', 'bar', 4)])?.id,
    pickRevealSource([src('other', 'other', 4), src('bar', 'bar', 3)])?.id,
    revealWorthIt(pickRevealSource([src('other', 'other', 4), src('bar', 'bar', 3)])),
    revealWorthIt(pickRevealSource([src('bar', 'bar', 3)])),
    revealWorthIt(pickRevealSource([src('arc', 'arc', 500), src('bar', 'bar', 3)])),
  ], ['bar', true, 'other', true, 'other', 'other', false, false, false])
  eq('reveal (0.9.11): the sheet offers Stack them and no longer a close-everything button', [
    'stackClose' in REVEAL_COPY,
    REVEAL_COPY.stack,
    REVEAL_COPY.fresh,
    /close/i.test(REVEAL_COPY.tabsHint),
  ], [false, 'Stack them', 'Start fresh', false])
  const words = Object.values(REVEAL_COPY).map((w) => (typeof w === 'function' ? (w as (...a: unknown[]) => string)('Bookmarks bar', 3, 2) : w))
  eq('reveal copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('reveal copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.14: reveal or welcome, by install date (revealPlan.ts) ----------
import { REVEAL_SPLIT, firstRunArm, pacificDate } from '../src/lib/revealPlan'
{
  const HOUR = 3600000
  const ymd = (at: number) => {
    const d = pacificDate(at)
    return `${d.year}-${d.month}-${d.day}`
  }
  // The switch may name one arm in a later release; these checks hold for all three values.
  eq('first-run split: the switch is split, reveal or welcome', ['split', 'reveal', 'welcome'].includes(REVEAL_SPLIT), true)
  // Winter is UTC-8: the Pacific day turns at 08:00 UTC.
  eq('first-run split: a Pacific date in winter turns at 08:00 UTC', [
    ymd(Date.UTC(2026, 11, 10, 7, 59)),
    ymd(Date.UTC(2026, 11, 10, 8, 0)),
    ymd(Date.UTC(2027, 0, 1, 7, 59)),
    ymd(Date.UTC(2027, 0, 1, 8, 0)),
  ], ['2026-12-9', '2026-12-10', '2026-12-31', '2027-1-1'])
  // Summer is UTC-7: the day turns at 07:00 UTC.
  eq('first-run split: a Pacific date in summer turns at 07:00 UTC', [
    ymd(Date.UTC(2027, 6, 4, 6, 59)),
    ymd(Date.UTC(2027, 6, 4, 7, 0)),
  ], ['2027-7-3', '2027-7-4'])
  // 2027: daylight time starts Sun 14 Mar at 2:00 (10:00 UTC) and ends Sun 7 Nov at 2:00 (09:00 UTC).
  eq('first-run split: the day after each clock change turns at the new offset', [
    ymd(Date.UTC(2027, 2, 14, 7, 59)), // 23:59 PST on the 13th
    ymd(Date.UTC(2027, 2, 14, 8, 0)), // 00:00 PST on the 14th
    ymd(Date.UTC(2027, 2, 15, 6, 59)), // 23:59 PDT on the 14th
    ymd(Date.UTC(2027, 2, 15, 7, 0)), // 00:00 PDT on the 15th
    ymd(Date.UTC(2027, 10, 7, 6, 59)), // 23:59 PDT on the 6th
    ymd(Date.UTC(2027, 10, 7, 7, 0)), // 00:00 PDT on the 7th
    ymd(Date.UTC(2027, 10, 8, 7, 59)), // 23:59 PST on the 7th
    ymd(Date.UTC(2027, 10, 8, 8, 0)), // 00:00 PST on the 8th
  ], ['2027-3-13', '2027-3-14', '2027-3-14', '2027-3-15', '2027-11-6', '2027-11-7', '2027-11-7', '2027-11-8'])
  // Every hour from Dec 2026 to the end of 2028 against the runtime's own time zone data.
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric' })
  const intl = (at: number) => {
    const p = Object.fromEntries(fmt.formatToParts(at).map((x) => [x.type, x.value]))
    return `${p.year}-${p.month}-${p.day}`
  }
  const off: string[] = []
  for (let at = Date.UTC(2026, 11, 1); at < Date.UTC(2029, 0, 1) && off.length < 5; at += HOUR) {
    if (ymd(at) !== intl(at)) off.push(new Date(at).toISOString())
  }
  eq('first-run split: the Pacific date matches the time zone data every hour through 2028', off, [])

  eq('first-run split: even Pacific dates get the reveal, odd dates the welcome', [
    firstRunArm(Date.UTC(2026, 11, 10, 20), 'split'), // 10 Dec, noon
    firstRunArm(Date.UTC(2026, 11, 11, 20), 'split'), // 11 Dec, noon
    firstRunArm(Date.UTC(2026, 11, 10, 7, 59), 'split'), // still 9 Dec in Pacific time
    firstRunArm(Date.UTC(2026, 11, 11, 7, 59), 'split'), // still 10 Dec
    firstRunArm(Date.UTC(2026, 11, 31, 20), 'split'),
    firstRunArm(Date.UTC(2027, 0, 1, 20), 'split'), // the 31st and the 1st are both odd
    firstRunArm(Date.UTC(2027, 0, 2, 20), 'split'),
  ], ['reveal', 'welcome', 'welcome', 'reveal', 'welcome', 'welcome', 'reveal'])
  // A computer east of the date line installs on its own 11th, which is still the 10th in Pacific time.
  eq('first-run split: the arm follows the Pacific date wherever the computer is', firstRunArm(Date.UTC(2026, 11, 11, 1), 'split'), 'reveal')
  eq('first-run split: the switch forces one arm for every date', [
    firstRunArm(Date.UTC(2026, 11, 10, 20), 'welcome'),
    firstRunArm(Date.UTC(2026, 11, 11, 20), 'welcome'),
    firstRunArm(Date.UTC(2026, 11, 10, 20), 'reveal'),
    firstRunArm(Date.UTC(2026, 11, 11, 20), 'reveal'),
  ], ['welcome', 'welcome', 'reveal', 'reveal'])
  eq('first-run split: the default follows the shipped switch', firstRunArm(Date.UTC(2026, 11, 11, 20)), REVEAL_SPLIT === 'split' ? 'welcome' : REVEAL_SPLIT)
  eq('first-run split: an unreadable time gets the reveal', firstRunArm(NaN, 'split'), 'reveal')
  let reveal = 0
  for (let d = 1; d <= 28; d++) if (firstRunArm(Date.UTC(2027, 1, d, 20), 'split') === 'reveal') reveal++
  eq('first-run split: a 28-day month splits evenly', reveal, 14)
}

// ---------- 0.9.10: Your 2026 in Stackboard (wrappedPlan.ts) ----------
import {
  NO_MARKER,
  WRAPPED_CARD_MIN_AGE_MS,
  WRAPPED_CARD_SHOWS,
  WRAPPED_COPY,
  WRAPPED_MIN_SAVED,
  boardLine,
  cardFinished,
  count as wrappedCount,
  fullDay,
  heroWords,
  hostOf,
  localDay,
  markRetired,
  markSaved,
  markShown,
  noteFoundingDay,
  parseWrappedMarker,
  wrappedCardDue,
  wrappedCardLine,
  wrappedCardSeason,
  wrappedFacts,
  wrappedOffered,
  wrappedSeason,
  wrappedShareText,
  wrappedStats,
  wrappedTiles,
} from '../src/lib/wrappedPlan'
import type { Bookmark as WLink, Space as WSpace, Stack as WStack } from '../src/lib/types'
{
  // Local-clock times, as the board's dateAdded values read on this computer.
  const at = (y: number, m: number, d: number, h = 12, min = 0, s = 0, ms = 0) => new Date(y, m - 1, d, h, min, s, ms).getTime()
  let n = 0
  const link = (url: string, dateAdded?: number): WLink => ({ id: `w${++n}`, title: `Title ${n}`, url, parentStackId: 'x', ...(dateAdded === undefined ? {} : { dateAdded }) })
  const stack = (title: string, bookmarks: WLink[], extra: Partial<WStack> = {}): WStack => ({ id: `st${++n}`, title, parentSpaceId: 'sp', bookmarks, ...extra })
  const space = (name: string, stacks: WStack[], extra: Partial<WSpace> = {}): WSpace => ({ id: `sp${++n}`, rawTitle: name, name, emoji: '', stacks, ...extra })

  const empty = wrappedStats({ spaces: [], year: 2026 })
  eq('wrapped: an empty board has nothing to show and is not offered', [
    empty.saved, empty.links, empty.spaces, empty.stacks, empty.busiestStack, empty.topSite, empty.oldest, empty.busiestMonth, empty.stashes, empty.todosDone, wrappedOffered(empty),
  ], [0, 0, 0, 0, null, null, null, null, null, null, false])
  const bare = wrappedStats({ spaces: [space('Empty', [stack('Nothing yet', [])])], year: 2026 })
  eq('wrapped: a space with an empty stack has no busiest stack', [bare.spaces, bare.stacks, bare.links, bare.busiestStack], [1, 1, 0, null])

  // A board with a bit of everything: www and bare hosts, a page with no site, a folder inside a
  // stack, a to-do stack, the last moment of 2025 and the first of 2027, and a company space.
  const board: WSpace[] = [
    space('Work', [
      stack('Dev', [
        link('https://github.com/a', at(2026, 3, 2)),
        link('https://stackoverflow.com/q/1', at(2026, 3, 3)),
        link('https://stackoverflow.com/q/2', at(2026, 3, 4)),
        link('https://github.com/b', at(2026, 3, 5)),
        link('https://www.github.com/c', at(2026, 4, 1)),
        link('file:///C:/notes.txt', at(2026, 4, 2)),
      ]),
      stack('Reading', [link('https://www.nytimes.com/x', at(2026, 6, 3)), link('https://nytimes.com/y', at(2026, 6, 4))], {
        folders: [{ id: 'f1', title: 'Long reads', parentId: 'x', bookmarks: [link('https://en.wikipedia.org/wiki/X', at(2019, 5, 1)), link('https://example.com/')], folders: [] }],
      }),
      stack('Groceries', [], { todo: { id: 'abcdefgh12345678', anchorId: 'm1' } }),
    ]),
    space('Home', [
      stack('Recipes', [
        link('https://www.seriouseats.com/a', at(2025, 12, 31, 23, 59, 59, 999)),
        link('https://seriouseats.com/b', at(2026, 1, 1, 0, 0, 0, 0)),
        link('https://seriouseats.com/c', at(2026, 12, 31, 23, 59, 59, 999)),
        link('https://seriouseats.com/d', at(2027, 1, 1, 0, 0, 0, 0)),
      ]),
    ]),
    space('Acme', [stack('Company links', Array.from({ length: 10 }, (_, i) => link(`https://intranet.example/${i}`, at(2026, 2, 1))))], { company: true }),
  ]
  const todos = [
    { id: 't1', text: 'a', done: true, at: at(2026, 5, 1) },
    { id: 't2', text: 'b', done: true, at: at(2026, 12, 31, 23, 0) },
    { id: 't3', text: 'c', done: true, at: at(2025, 12, 31, 23, 0) },
    { id: 't4', text: 'd', done: false, at: at(2026, 7, 1) },
  ]
  const s = wrappedStats({ spaces: board, year: 2026, stashes: 12, todos })
  eq('wrapped: links on the board count folders inside stacks and leave the company space out', [s.links, s.spaces, s.stacks], [14, 2, 4])
  eq('wrapped: links saved in the year, from its first moment to its last, a page with no site included', s.saved, 10)
  eq('wrapped: the busiest stack is the one with the most links', s.busiestStack, { name: 'Dev', links: 6 })
  eq('wrapped: the most-saved site joins www and bare hosts, and only counts the year', s.topSite, { host: 'github.com', links: 3 })
  eq('wrapped: the busiest month', s.busiestMonth, { month: 2, links: 4 })
  eq('wrapped: the oldest link on the board is its site and day, from any year', s.oldest, { host: 'en.wikipedia.org', at: at(2019, 5, 1) })
  eq('wrapped: stashes from the counter, to-dos done that were added in the year', [s.stashes, s.todosDone], [12, 2])
  eq('wrapped: no stash counter and unread lists give no numbers', [wrappedStats({ spaces: board, year: 2026 }).stashes, wrappedStats({ spaces: board, year: 2026, stashes: null, todos: null }).todosDone], [null, null])
  const y2025 = wrappedStats({ spaces: board, year: 2025 })
  eq('wrapped: another year counts only its own links', [y2025.saved, y2025.topSite, y2025.busiestMonth], [1, { host: 'seriouseats.com', links: 1 }, { month: 11, links: 1 }])

  // Ties.
  const tieStacks = wrappedStats({
    spaces: [
      space('A', [stack('Alpha', [link('https://a.com/1', at(2026, 2, 1)), link('https://a.com/2', at(2026, 2, 2))])]),
      space('B', [stack('Beta', [link('https://b.com/1', at(2026, 5, 1)), link('https://b.com/2', at(2026, 5, 2))])]),
    ],
    year: 2026,
  })
  eq('wrapped ties: the first busiest stack on the board, and the earlier busiest month', [tieStacks.busiestStack?.name, tieStacks.busiestMonth?.month], ['Alpha', 1])
  // b.com sits first on the board, but a.com reaches three links first (5 Mar against 6 Mar).
  const tieSites = wrappedStats({
    spaces: [space('S', [
      stack('B first', [link('https://b.com/1', at(2026, 3, 3)), link('https://b.com/2', at(2026, 3, 4)), link('https://b.com/3', at(2026, 3, 6))]),
      stack('A second', [link('https://a.com/1', at(2026, 3, 1)), link('https://a.com/2', at(2026, 3, 2)), link('https://a.com/3', at(2026, 3, 5))]),
    ])],
    year: 2026,
  })
  eq('wrapped ties: of two sites with as many links, the one that got there first', tieSites.topSite, { host: 'a.com', links: 3 })
  const same = at(2026, 8, 8)
  const tieOld = wrappedStats({ spaces: [space('S', [stack('One', [link('https://first.com/', same)]), stack('Two', [link('https://second.com/', same)])])], year: 2026 })
  eq('wrapped ties: of two links saved at the same moment, the oldest is the first on the board', tieOld.oldest?.host, 'first.com')

  // Under five links in the year, nothing is offered; links from other years don't count.
  const few = (k: number) => wrappedStats({
    spaces: [space('S', [stack('T', [
      ...Array.from({ length: k }, (_, i) => link(`https://x.com/${i}`, at(2026, 9, 1 + i))),
      ...Array.from({ length: 10 }, (_, i) => link(`https://old.com/${i}`, at(2025, 9, 1 + i))),
    ])])],
    year: 2026,
  })
  eq('wrapped: offered from five links saved in the year', [wrappedOffered(few(4)), wrappedOffered(few(WRAPPED_MIN_SAVED)), few(4).links], [false, true, 14])

  eq('wrapped: sites as people say them, web links only', [
    hostOf('https://www.GitHub.com/x'), hostOf('http://localhost:3000/'), hostOf('https://192.168.1.1/'), hostOf('chrome://settings'), hostOf('file:///C:/a.txt'), hostOf('not a url'),
  ], ['github.com', 'localhost', '192.168.1.1', null, null, null])
  eq('wrapped: numbers and days in English', [wrappedCount(1248), wrappedCount(5), fullDay(at(2026, 6, 3)), localDay(at(2026, 12, 4, 0, 0)), localDay(at(2026, 12, 3, 23, 59, 59, 999))], ['1,248', '5', '3 Jun 2026', '2026-12-04', '2026-12-03'])

  // The words: counts and site names only, the stack's name only when asked for.
  eq('wrapped tiles: counts and site names, in order', wrappedTiles(s, false), [
    { key: 'site', label: 'Most saved site', value: 'github.com', sub: '3 links' },
    { key: 'month', label: 'Busiest month', value: 'March', sub: '4 links saved' },
    { key: 'stack', label: 'Busiest stack', value: '6 links', sub: '' },
    { key: 'oldest', label: 'Oldest link', value: 'en.wikipedia.org', sub: 'saved 1 May 2019' },
  ])
  eq('wrapped tiles: Show stack names puts the busiest stack on the picture', wrappedTiles(s, true)[2], { key: 'stack', label: 'Busiest stack', value: 'Dev', sub: '6 links' })
  eq('wrapped facts: the board now, then to-dos done and stashes', wrappedFacts(s), [
    { key: 'links', label: 'Links on the board', value: '14' },
    { key: 'spaces', label: 'Spaces', value: '2' },
    { key: 'stacks', label: 'Stacks', value: '4' },
    { key: 'todos', label: 'To-dos done', value: '2' },
    { key: 'stashes', label: 'Stashes', value: '12' },
  ])
  eq('wrapped facts: one of each reads in the singular', wrappedFacts({ ...s, links: 1, spaces: 1, stacks: 1, todosDone: 1, stashes: 1 }).map((f) => f.label), ['Link on the board', 'Space', 'Stack', 'To-do done', 'Stash'])
  eq('wrapped facts: no to-dos done and no stash counter leave their rows out',wrappedFacts(wrappedStats({ spaces: board, year: 2026, todos: [] })).map((f) => f.key), ['links', 'spaces', 'stacks'])
  const files = wrappedStats({ spaces: [space('S', [stack('Files', Array.from({ length: 6 }, (_, i) => link(`file:///C:/f${i}.txt`, at(2026, 2, 1 + i))))])], year: 2026 })
  eq('wrapped tiles: a board of pages with no site has no site tiles', [wrappedOffered(files), wrappedTiles(files, false).map((t) => t.key)], [true, ['month', 'stack']])
  eq('wrapped: the share text', wrappedShareText(s, false), [
    'My 2026 in Stackboard',
    '10 links saved, most often from github.com',
    'Busiest month: March (4 links saved)',
    'Busiest stack: 6 links',
    'Oldest link: en.wikipedia.org (saved 1 May 2019)',
    'To-dos done: 2',
    'Stashes: 12',
    '14 links on the board, in 2 spaces and 4 stacks',
    'getstackboard.com/wrapped',
  ].join('\n'))
  const titles = board.flatMap((sp) => sp.stacks.flatMap((st) => [...st.bookmarks, ...(st.folders ?? []).flatMap((f) => f.bookmarks)].map((b) => b.title)))
  const plain = wrappedShareText(s, false)
  const named = wrappedShareText(s, true)
  eq('wrapped privacy: no stack or space names and no link titles unless asked; the asked-for name only', [
    ['Dev', 'Reading', 'Recipes', 'Work', 'Home', 'Acme'].filter((w) => plain.includes(w)),
    titles.filter((t) => plain.includes(t) || named.includes(t)),
    named.includes('Busiest stack: Dev (6 links)'),
    ['Reading', 'Recipes', 'Work', 'Home'].filter((w) => named.includes(w)),
  ], [[], [], true, []])
  eq('wrapped: the big number, the board line and the card line', [
    heroWords(s), heroWords({ ...s, saved: 1 }), boardLine(s), boardLine({ ...s, links: 1, spaces: 1, stacks: 1 }), wrappedCardLine(s), wrappedCardLine({ ...s, topSite: null }),
  ], [
    'links saved',
    'link saved',
    '14 links on the board, in 2 spaces and 4 stacks',
    '1 link on the board, in 1 space and 1 stack',
    '10 links saved this year, most often from github.com. Here it is in one picture you can share.',
    '10 links saved this year. Here it is in one picture you can share.',
  ])

  // When: Settings from 1 Dec, the corner card from 4 Dec, both to the end of 15 Jan, local time.
  eq('wrapped: the Settings row from 1 Dec to 15 Jan', [
    wrappedSeason(at(2026, 11, 30, 23, 59, 59, 999)), wrappedSeason(at(2026, 12, 1, 0, 0)), wrappedSeason(at(2027, 1, 15, 23, 59, 59, 999)), wrappedSeason(at(2027, 1, 16, 0, 0)),
  ], [false, true, true, false])
  eq('wrapped: the corner card from 4 Dec to 15 Jan', [
    wrappedCardSeason(at(2026, 12, 3, 23, 59, 59, 999)), wrappedCardSeason(at(2026, 12, 4, 0, 0)), wrappedCardSeason(at(2027, 1, 15, 23, 59)), wrappedCardSeason(at(2027, 1, 16, 0, 0)),
  ], [false, true, true, false])

  const base = {
    now: at(2026, 12, 10),
    offered: true,
    marker: NO_MARKER,
    opens: 10,
    firstSeen: at(2026, 11, 1),
    locked: false,
    noteApplies: false,
    noteShown: null,
    welcoming: false,
  } as Parameters<typeof wrappedCardDue>[0]
  const due = (o: Partial<typeof base>) => wrappedCardDue({ ...base, ...o })
  eq('wrapped card: due on a settled board in the season', due({}), true)
  eq('wrapped card: never when not offered, under a company lock or on the welcome screen', [due({ offered: false }), due({ locked: true }), due({ welcoming: true })], [false, false, false])
  eq('wrapped card: from 4 Dec to 15 Jan', [due({ now: at(2026, 12, 3, 23, 0) }), due({ now: at(2026, 12, 4, 0, 0) }), due({ now: at(2027, 1, 15, 22, 0) }), due({ now: at(2027, 1, 16, 9, 0) })], [false, true, true, false])
  eq('wrapped card: on two new tabs at most, never twice in a day, never after Not now', [
    due({ marker: { ...NO_MARKER, retired: true } }),
    due({ marker: { ...NO_MARKER, shown: WRAPPED_CARD_SHOWS, day: '2026-12-05' } }),
    due({ marker: { ...NO_MARKER, shown: 1, day: '2026-12-10' } }),
    due({ marker: { ...NO_MARKER, shown: 1, day: '2026-12-09' } }),
  ], [false, false, false, true])
  const DAY = 86_400_000
  eq("wrapped card (0.9.12): waits for this computer's board to be 30 days old, and for the third new tab", [
    due({ firstSeen: base.now - 29 * DAY }),
    due({ firstSeen: base.now - 31 * DAY }),
    due({ firstSeen: base.now - WRAPPED_CARD_MIN_AGE_MS + 1 }),
    due({ firstSeen: base.now - WRAPPED_CARD_MIN_AGE_MS }),
    due({ firstSeen: base.now - 21 * 3600000 }),
    due({ opens: 2 }),
    WRAPPED_CARD_MIN_AGE_MS,
  ], [false, true, false, true, false, false, 30 * DAY])
  // A quiet first week (0.9.12): neither the December note nor the card on day 2 with 5 new tabs; the
  // note on day 8 with 12, the card not until the board is 30 days old.
  const note = (o: { opens: number; firstSeen: number; now?: number }) =>
    foundingNote({ state: { kind: 'free', trialUsed: false }, early: false, now: base.now, shown: null, welcoming: false, checkoutPending: false, ...o })
  const day2 = { opens: 5, firstSeen: base.now - 2 * DAY }
  const day8 = { opens: 12, firstSeen: base.now - 8 * DAY }
  eq('quiet first week: day 2 with 5 new tabs gets neither card, day 8 with 12 gets the December note only', [
    note(day2), due({ ...day2, noteApplies: true }), due({ ...day2, noteApplies: false }),
    note(day8), due({ ...day8, noteApplies: true }), due({ ...day8, noteApplies: false }),
  ], [null, false, false, 'december', false, false])
  eq('wrapped card (0.9.12): a 31-day-old board gets it, a 29-day-old one does not', [
    due({ opens: 12, firstSeen: base.now - 31 * DAY }),
    due({ opens: 12, firstSeen: base.now - 29 * DAY }),
    due({ opens: 40, firstSeen: base.now - 31 * DAY, noteApplies: true, noteShown: 'december', marker: { ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-02' } }),
    due({ opens: 40, firstSeen: base.now - 29 * DAY, noteApplies: true, noteShown: 'december', marker: { ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-02' } }),
  ], [true, false, true, false])
  eq('wrapped card: never on a day the December note shows, and waits while it is still to come', [
    due({ noteApplies: true, noteShown: null }),
    due({ noteApplies: true, noteShown: 'december', marker: { ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-10' } }),
    due({ noteApplies: true, noteShown: 'december', marker: { ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-09' } }),
    due({ now: at(2026, 12, 29), noteApplies: true, noteShown: 'december', marker: { ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-01' } }),
    due({ now: at(2026, 12, 29), noteApplies: true, noteShown: 'last-days', marker: { ...NO_MARKER, noteSeen: 'last-days', noteDay: '2026-12-28' } }),
    due({ noteApplies: false, noteShown: null }),
    due({ now: at(2027, 1, 2), noteApplies: true, noteShown: null }),
  ], [false, false, true, false, true, true, true])
  // 0.9.12: the card waits for the note only where the note can show (foundingNoteSettled, the same
  // test foundingNote makes). On a board 30 days old with fewer than 10 new tabs the note can't show
  // yet, and the card goes first; it never waits on a note that isn't due.
  eq('wrapped card (0.9.12): it waits for a December note that can show, and goes first before the 10th new tab', [
    due({ noteApplies: true, noteShown: null, opens: FOUNDING_NOTE_OPENS - 1 }),
    due({ noteApplies: true, noteShown: null, opens: FOUNDING_NOTE_OPENS }),
    due({ now: at(2026, 12, 29), noteApplies: true, noteShown: null, opens: 3 }),
    due({ now: at(2026, 12, 29), noteApplies: true, noteShown: null, opens: 30 }),
  ], [true, false, true, false])
  const grid = [3, 9, 10, 11, 40].flatMap((opens) => [30, 31, 45, 90].map((days) => ({ opens, firstSeen: base.now - days * DAY })))
  eq('wrapped card (0.9.12): on a board old enough for it, it waits exactly where the December note would show', grid.filter((o) => due({ ...o, noteApplies: true, noteShown: null }) !== (note(o) === null)), [])

  eq('wrapped marker: the December note seen in a new window marks today, the same window changes nothing', [
    noteFoundingDay(NO_MARKER, null, '2026-12-01') === NO_MARKER,
    noteFoundingDay(NO_MARKER, 'december', '2026-12-01'),
    noteFoundingDay({ ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-01' }, 'last-days', '2026-12-28'),
    noteFoundingDay({ ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-01' }, null, '2026-12-03'),
  ], [
    true,
    { ...NO_MARKER, noteSeen: 'december', noteDay: '2026-12-01' },
    { ...NO_MARKER, noteSeen: 'last-days', noteDay: '2026-12-28' },
    { ...NO_MARKER, noteSeen: null, noteDay: '2026-12-01' },
  ])
  const once = markShown(NO_MARKER, '2026-12-05')
  eq('wrapped marker: shown, retired and saved', [
    once, cardFinished(once), cardFinished(markShown(once, '2026-12-06')), markRetired(once).retired, cardFinished(markRetired(once)), markSaved(NO_MARKER),
  ], [
    { ...NO_MARKER, shown: 1, day: '2026-12-05' }, false, true, true, true, { ...NO_MARKER, retired: true, saved: true },
  ])
  eq('wrapped marker: parsing keeps what it knows and drops junk', [
    parseWrappedMarker(null),
    parseWrappedMarker('junk'),
    parseWrappedMarker('[1]'),
    parseWrappedMarker('{"shown":"2","day":"5 Dec","retired":1,"noteSeen":"later","noteDay":7}'),
    parseWrappedMarker('{"shown":-3}').shown,
    parseWrappedMarker(JSON.stringify({ shown: 1, day: '2026-12-05', retired: true, saved: true, noteSeen: 'december', noteDay: '2026-12-01' })),
  ], [
    NO_MARKER, NO_MARKER, NO_MARKER, NO_MARKER, 0,
    { shown: 1, day: '2026-12-05', retired: true, saved: true, noteSeen: 'december', noteDay: '2026-12-01' },
  ])

  const words = [...Object.values(WRAPPED_COPY), plain, named, wrappedCardLine(s), ...wrappedTiles(s, true).flatMap((t) => [t.label, t.value, t.sub]), ...wrappedFacts(s).flatMap((f) => [f.label, f.value])]
  eq('wrapped copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('wrapped copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- Give Pro, get Pro (referrals, 6 Dec 2026; pass 2, 7 Dec) ----------
// The extension's rules in src/lib/refPlan.ts, and the server's in site/api/_lib/ref.js (plain
// JavaScript with no imports), run here against an in-memory Blob store that counts operations the
// way Vercel bills them: each read is a simple operation (an uncached get), each write an advanced
// one (a put). It has no list. A simulated month runs the extension's rules and the server together
// against the Hobby plan's allowance.
import {
  FRIEND_GETS,
  GIFT_WON_LINE,
  PAID_SPANS_MAX,
  REF_ASK_ANY_TAB_AGE_MS,
  REF_CAP,
  REF_COPY,
  REF_MIN_WAIT_MS,
  REF_OPEN_GAP_MS,
  REF_POLL_DAYS,
  REF_RETRY_MS,
  REF_SPAN_MS,
  REF_STORE_URL,
  SHARE_SUBJECT,
  SHARE_TARGETS,
  SHARE_TEXT,
  activateDue,
  bankedMs,
  chainEnd,
  claimRefusal,
  cleanName as refCleanName,
  cornerShownOn,
  dayToNote,
  giftDayLabel,
  giftWaitDay,
  giftWaitLine,
  giftWaitTitle,
  giftWaiting,
  giftWonDue,
  giftWonTitle,
  lastPollPoint,
  localDay as refLocalDay,
  makeSecret,
  monthsWords,
  nameFromHash,
  newWins,
  noteCornerDay,
  notePaid,
  openCheckDue,
  profileInstalledAt,
  readAskMarker,
  readCode,
  readDays,
  readFriend,
  readSecret,
  readSeen,
  readShared,
  readSpans,
  readStatus,
  readStoredStatus,
  refAskDue,
  refEvents,
  refLink,
  refPlanLine,
  refUntil,
  refView,
  serverTime,
  settleDue,
  shareToNote,
  shareUrl,
  statusDue,
  winAddsTime,
  winCardDue,
  winTitle,
  type RefDays,
  type RefFriend,
  type RefStatus,
  type Span,
} from '../src/lib/refPlan'
import {
  CAP as SERVER_CAP,
  CODE_LENGTH as SERVER_CODE_LENGTH,
  IP_CAPS,
  MIN_WAIT_MS as SERVER_MIN_WAIT_MS,
  SPAN_MS as SERVER_SPAN_MS,
  base32,
  chainUntil,
  createRef,
  ipKey,
  readClaim,
  readCode as serverReadCode,
  readSecret as serverReadSecret,
  readTally,
  utcDay,
  utcMonth,
} from '../site/api/_lib/ref.js'
import { createHash, createHmac } from 'node:crypto'
{
  const D = 86_400_000
  const H = 3_600_000
  const MIN = 60_000
  const T = new Date(2027, 0, 10, 9, 0).getTime() // 10 Jan 2027, 09:00 local
  const SPAN = REF_SPAN_MS

  // Codes, secrets, names and links
  eq('ref code: lower case, look-alikes folded, Crockford only, 8 long', [
    readCode('ABCD2345'), readCode(' abcdi0l5 '), readCode('abcdefgu'), readCode('abc'), readCode('abcd-234'), readCode(42),
  ], ['abcd2345', 'abcd1015', null, null, null, null])
  const sixteen = new Uint8Array(16).fill(255)
  eq('ref secret: 16 bytes as 22 base64url characters, and only that reads back', [makeSecret(sixteen), readSecret(makeSecret(sixteen)), readSecret('short'), readSecret('a+b/'.repeat(5) + 'cd'), makeSecret(new Uint8Array(16)).length], [
    '_____________________w', '_____________________w', null, null, 22,
  ])
  eq('ref name: one line of letters, at most 24, nothing that could be markup', [
    refCleanName('  Sam <b>Lee</b>  '), refCleanName("Zoë O'Neill"), refCleanName('A'.repeat(40)).length, refCleanName(5), refCleanName('‮evil‬'),
  ], ['Sam bLeeb', "Zoë O'Neill", 24, '', 'evil'])
  eq('ref link: the code in the path, the name only in the fragment', [refLink('abcd2345'), refLink('abcd2345', 'Sam Lee'), refLink('abcd2345', '<<>>')], [
    'https://getstackboard.com/r/abcd2345', 'https://getstackboard.com/r/abcd2345#n=Sam%20Lee', 'https://getstackboard.com/r/abcd2345',
  ])
  eq('ref link: the landing page reads the name back from the fragment', [
    nameFromHash('#n=Sam%20Lee'), nameFromHash('#x=1&n=Zo%C3%AB'), nameFromHash('#n=Sam+Lee'), nameFromHash('#n=%E0%A4%A'), nameFromHash(''), nameFromHash('#name=Sam'),
  ], ['Sam Lee', 'Zoë', 'Sam Lee', '', '', ''])
  eq('ref store link: the listing, labelled as a referral', REF_STORE_URL, 'https://chromewebstore.google.com/detail/bgcedhchngcopaefchpkbhioagknnpma?utm_source=referral&utm_campaign=give-get')

  // Sharing: each app's own address, the text and the link intact (the name's # included)
  const link = refLink('abcd2345', 'Sam')
  const q = (u: string, k: string) => new URL(u).searchParams.get(k)
  const urls = Object.fromEntries(SHARE_TARGETS.map((t) => [t.key, shareUrl(t.key, link)]))
  eq('ref share: five apps in order', SHARE_TARGETS.map((t) => t.label), ['Email', 'WhatsApp', 'X', 'LinkedIn', 'Telegram'])
  eq('ref share: every address and what it carries', [
    urls.email.startsWith('mailto:?'), q(urls.email, 'subject'), q(urls.email, 'body'),
    new URL(urls.whatsapp).origin + new URL(urls.whatsapp).pathname, q(urls.whatsapp, 'text'),
    new URL(urls.x).origin + new URL(urls.x).pathname, q(urls.x, 'text'), q(urls.x, 'url'),
    new URL(urls.linkedin).origin + new URL(urls.linkedin).pathname, q(urls.linkedin, 'url'),
    new URL(urls.telegram).origin + new URL(urls.telegram).pathname, q(urls.telegram, 'url'), q(urls.telegram, 'text'),
  ], [
    true, SHARE_SUBJECT, `${SHARE_TEXT} ${link}`,
    'https://wa.me/', `${SHARE_TEXT} ${link}`,
    'https://x.com/intent/post', SHARE_TEXT, link,
    'https://www.linkedin.com/sharing/share-offsite/', link,
    'https://t.me/share/url', link, SHARE_TEXT,
  ])
  eq('ref share: the email body keeps spaces as %20 (mail apps read + literally)', urls.email.includes('+'), false)

  // Who may claim
  const base = { code: 'abcd2345', lockPro: false, now: T, installedAt: T - 2 * D, early: false, claimed: false, ownCode: null }
  eq('ref claim: a profile under 7 days old claims; each refusal in its order', [
    claimRefusal(base),
    claimRefusal({ ...base, lockPro: true, code: null }),
    claimRefusal({ ...base, code: null }),
    claimRefusal({ ...base, ownCode: 'abcd2345', claimed: true }),
    claimRefusal({ ...base, claimed: true }),
    claimRefusal({ ...base, installedAt: T - 7 * D }),
    claimRefusal({ ...base, installedAt: T - 7 * D + 60_000 }),
    claimRefusal({ ...base, early: true }),
    claimRefusal({ ...base, installedAt: null }),
    claimRefusal({ ...base, ownCode: 'zzzzzzzz' }),
  ], [null, 'locked', 'invalid', 'own', 'claimed', 'not-new', null, 'not-new', null, null])
  eq('ref claim: the earliest install signal counts; none at all is a brand-new install', [
    profileInstalledAt([null, undefined, 0, T - 3 * D, T - D]), profileInstalledAt([]), profileInstalledAt([NaN as unknown as number]),
  ], [T - 3 * D, null, null])
  eq("ref claim: the server's time is kept, unless the clocks are more than a day apart", [serverTime(T - H, T), serverTime(T - D, T), serverTime(T + 2 * D, T), serverTime('x', T), serverTime(NaN, T)], [T - H, T - D, T, T, T])
  eq('ref friend: what the service worker keeps reads back, with the third day once it came; junk reads as none', [
    readFriend({ code: 'ABCD2345', name: 'Sam<', at: T }), readFriend({ code: 'abcd2345', name: 'Sam', at: T, wonAt: T + 2 * D }), readFriend({ code: 'abcd2345', at: T, wonAt: -1 }),
    readFriend({ code: 'nope', at: T }), readFriend({ code: 'abcd2345' }), readFriend(null),
  ], [{ code: 'abcd2345', name: 'Sam', at: T }, { code: 'abcd2345', name: 'Sam', at: T, wonAt: T + 2 * D }, { code: 'abcd2345', name: '', at: T }, null, null, null])

  // The friend's three days: 3 local days within 30, and 48 hours before the server counts them
  const friend: RefFriend = { code: 'abcd2345', name: 'Sam', at: T }
  const won: RefFriend = { ...friend, wonAt: T + 2 * D }
  const noDays = readDays(undefined)
  const oneDay: RefDays = { days: ['2027-01-10'] }
  const twoDays: RefDays = { days: ['2027-01-10', '2027-01-11'] }
  const three: RefDays = { days: ['2027-01-10', '2027-01-11', '2027-01-12'] }
  eq('ref days: today counts once, until 3 are in, within 30 days, and never after the third day', [
    dayToNote({ friend, days: noDays, now: T }),
    dayToNote({ friend, days: { days: [refLocalDay(T)] }, now: T + 3 * H }),
    dayToNote({ friend, days: { days: [refLocalDay(T)] }, now: T + D }),
    dayToNote({ friend, days: three, now: T + 5 * D }),
    dayToNote({ friend, days: noDays, now: T + 31 * D }),
    dayToNote({ friend, days: { days: [], settledAt: T }, now: T + D }),
    dayToNote({ friend: won, days: noDays, now: T + 3 * D }),
  ], ['2027-01-10', null, '2027-01-11', null, null, null, null])
  eq('ref third day: 3 days and 48 hours since the claim, until an answer is kept', [
    settleDue({ friend, days: three, now: T + 47 * H }),
    settleDue({ friend, days: three, now: T + 48 * H }),
    settleDue({ friend, days: twoDays, now: T + 5 * D }),
    settleDue({ friend: won, days: three, now: T + 5 * D }),
    settleDue({ friend, days: { ...three, settledAt: T + 3 * D }, now: T + 5 * D }),
  ], [false, true, false, false, false])
  eq('ref third day: after a call that got no answer, the next try waits an hour', [
    activateDue({ friend, days: three, now: T + 48 * H, triedAt: null }),
    activateDue({ friend, days: three, now: T + 48 * H, triedAt: T + 48 * H - 30 * MIN }),
    activateDue({ friend, days: three, now: T + 48 * H, triedAt: T + 48 * H - REF_RETRY_MS }),
    activateDue({ friend, days: three, now: T + 47 * H, triedAt: null }),
  ], [true, false, true, false])
  // Late at night: three local days come within 25 hours, and the 48 hours still hold the call back.
  const late: RefFriend = { ...friend, at: new Date(2027, 0, 10, 23, 30).getTime() }
  let lateDays = readDays(undefined)
  for (const at of [late.at, new Date(2027, 0, 11, 0, 10).getTime(), new Date(2027, 0, 12, 0, 20).getTime()]) {
    const d = dayToNote({ friend: late, days: lateDays, now: at })
    if (d) lateDays = { days: [...lateDays.days, d] }
  }
  eq('ref third day: three days in 25 hours still wait for 48', [lateDays.days, settleDue({ friend: late, days: lateDays, now: new Date(2027, 0, 12, 0, 20).getTime() }), settleDue({ friend: late, days: lateDays, now: late.at + 48 * H })], [
    ['2027-01-10', '2027-01-11', '2027-01-12'], false, true,
  ])
  eq('ref days: junk is dropped, 3 at most', readDays({ days: ['2027-01-10', 'x', 5, '2027-01-11', '2027-01-12', '2027-01-13'], settledAt: -1 }), { days: ['2027-01-10', '2027-01-11', '2027-01-12'] })

  // The server's answer about a link
  const got = readStatus({ code: 'ABCD2345', joined: 3, wins: [T + 2 * D, T + D, 'x', -5], until: 5 }, T + 4 * D)
  eq('ref status: read in our words, the wins sorted, joined never below the wins', got, { code: 'abcd2345', joined: 3, wins: [T + D, T + 2 * D], checkedAt: T + 4 * D })
  const fourteen = Array.from({ length: 14 }, (_, i) => T + i)
  eq('ref status: junk is none, and 14 wins keep the first 12', [readStatus(null, T), readStatus({}, T), readStatus({ joined: 1, wins: fourteen }, T)?.wins.length, readStatus({ joined: 1, wins: fourteen }, T)?.joined], [null, null, 12, 12])
  eq('ref status: a kept answer keeps its time (0 for a link not asked about yet); one without a time is none', [
    readStoredStatus({ ...got, checkedAt: T })?.checkedAt, readStoredStatus({ code: 'abcd2345', joined: 0, wins: [], checkedAt: 0 }), readStoredStatus({ joined: 1 }), readStoredStatus({ ...got, checkedAt: -1 }),
  ], [T, { code: 'abcd2345', joined: 0, wins: [], checkedAt: 0 }, null, null])
  const st = (p: Partial<RefStatus>): RefStatus => ({ code: 'abcd2345', joined: 0, wins: [], checkedAt: T, ...p })

  // When the extension asks: after a share, at 1, 3, 7, 14, 21 and 35 days, and when the section opens
  eq('ref shared: when the link last went out', [readShared({ at: T }), readShared({ at: -5 }), readShared(null), readShared({ at: 'x' })], [T, null, null, null])
  eq('ref shared: the first share is kept, then one an hour after the last', [shareToNote(null, T), shareToNote(T, T + 59 * MIN), shareToNote(T, T + H), shareToNote(T, T - D)], [true, false, true, true])
  eq('ref checks: the points are 1, 3, 7, 14, 21 and 35 days after the last share', [
    REF_POLL_DAYS, lastPollPoint(null, T), lastPollPoint(T, T + 23 * H), lastPollPoint(T, T + D), lastPollPoint(T, T + 5 * D), lastPollPoint(T, T + 34 * D), lastPollPoint(T, T + 400 * D),
  ], [[1, 3, 7, 14, 21, 35], null, null, T + D, T + 3 * D, T + 21 * D, T + 35 * D])
  const due = (p: { sharedAt?: number | null; checkedAt?: number; now: number; triedAt?: number | null }) =>
    statusDue({ sharedAt: p.sharedAt === undefined ? T : p.sharedAt, checkedAt: p.checkedAt ?? 0, now: p.now, triedAt: p.triedAt ?? null })
  eq('ref checks: a link never shared is never checked', [due({ sharedAt: null, now: T + D }), due({ sharedAt: null, now: T + 100 * D })], [false, false])
  eq('ref checks: a shared link, once at each point, at the first new tab after it', [
    due({ now: T + 12 * H }),
    due({ now: T + D + H }),
    due({ checkedAt: T + D + H, now: T + D + 2 * H }),
    due({ checkedAt: T + D + H, now: T + 3 * D }),
    due({ checkedAt: T + 3 * D, now: T + 6 * D }),
    due({ checkedAt: T + 21 * D, now: T + 34 * D }),
    due({ checkedAt: T + 21 * D, now: T + 40 * D }),
    due({ checkedAt: T + 40 * D, now: T + 300 * D }),
  ], [false, true, false, true, false, false, true, false])
  eq('ref checks: sharing again starts the points over', [due({ sharedAt: T + 10 * D, checkedAt: T + 7 * D, now: T + 10 * D + H }), due({ sharedAt: T + 10 * D, checkedAt: T + 7 * D, now: T + 11 * D })], [false, true])
  eq('ref checks: a check kept a day ahead (another clock) counts as old; an hour after a call that got no answer', [
    due({ checkedAt: T + 10 * D, now: T + 3 * D }), due({ now: T + D, triedAt: T + D - 30 * MIN }), due({ now: T + D, triedAt: T + D - H }),
  ], [true, false, true])
  const open = (p: { sharedAt?: number | null; checkedAt?: number; now: number; triedAt?: number | null }) =>
    openCheckDue({ sharedAt: p.sharedAt === undefined ? T : p.sharedAt, checkedAt: p.checkedAt ?? 0, now: p.now, triedAt: p.triedAt ?? null })
  eq('ref checks: opening Give Pro, get Pro checks a shared link at most hourly, and a link never shared never', [
    open({ sharedAt: null, now: T + D }),
    open({ now: T + 5 * MIN }),
    open({ checkedAt: T + 5 * MIN, now: T + 30 * MIN }),
    open({ checkedAt: T + 5 * MIN, now: T + 5 * MIN + REF_OPEN_GAP_MS }),
    open({ checkedAt: T + 5 * MIN, now: T + 2 * H, triedAt: T + 2 * H - 10 * MIN }),
  ], [false, true, false, true, false])

  // How long Pro from friends runs
  eq('ref chain: 6 months per event, each after the later of the event and the end so far', [
    chainEnd([]), chainEnd([T]), chainEnd([T, T + 10 * D]), chainEnd([T + 10 * D, T]), chainEnd([T, T + 300 * D]),
  ], [0, T + SPAN, T + 2 * SPAN, T + 2 * SPAN, T + 300 * D + SPAN])
  eq('ref chain: paid time stops the clock and the months carry on after it', [
    chainEnd([T], [[T + 10 * D, T + 40 * D]]),
    chainEnd([T + 20 * D], [[T + 10 * D, T + 40 * D]]),
    chainEnd([T], [[T + 200 * D, T + 210 * D]]),
    chainEnd([T], [[T + 10 * D, T + 20 * D], [T + 15 * D, T + 30 * D]]),
    chainEnd([T, T + D], [[T - 5 * D, T + 5 * D]]),
  ], [T + SPAN + 30 * D, T + 40 * D + SPAN, T + SPAN, T + SPAN + 20 * D, T + 5 * D + 2 * SPAN])
  eq('ref chain: the server chains the same way before paid time', [chainUntil([T, T + 10 * D, T + 400 * D]), chainEnd([T, T + 10 * D, T + 400 * D])], [T + 400 * D + SPAN, T + 400 * D + SPAN])
  eq("ref events: the friend's own third day, then the first 12 friends counted", [
    refEvents({ friend, status: null }),
    refEvents({ friend: won, status: null }),
    refEvents({ friend: won, status: st({ wins: [T + D, T + 5 * D] }) }),
    refEvents({ friend: null, status: st({ wins: fourteen }) }).length,
  ], [[], [T + 2 * D], [T + D, T + 2 * D, T + 5 * D], 12])
  eq('ref view: nothing before the third day, 6 months from it, nothing once they end', [
    refView({ friend, status: null, paid: [], now: T + D }),
    refView({ friend: won, status: null, paid: [], now: T + 3 * D }),
    refView({ friend: won, status: null, paid: [], now: T + 2 * D + SPAN }),
    refView({ friend: null, status: null, paid: [], now: T }),
  ], [{ until: null }, { until: T + 2 * D + SPAN }, { until: null }, { until: null }])
  eq('ref view: the dates hold with no check at all (a status 200 days old changes nothing)', refUntil({ friend: won, status: st({ wins: [T + 3 * D, T + 4 * D], checkedAt: T - 200 * D }), paid: [], now: T + 5 * D }), T + 2 * D + 3 * SPAN)

  // Precedence: a granted paid key, then Pro from friends, then the trial, then a key with a problem, then free
  const okKey = { key: 'SB-OK', status: 'granted' as const, checkedAt: T, okAt: T }
  const badKey = { key: 'SB-OFF', status: 'disabled' as const, checkedAt: T }
  eq('ref precedence: paid key > Pro from friends > trial > key with a problem > free', [
    proState({ license: okKey, trialStartedAt: T, now: T + D, refUntil: T + SPAN }),
    proState({ license: null, trialStartedAt: T, now: T + D, refUntil: T + SPAN }),
    proState({ license: badKey, trialStartedAt: null, now: T + D, refUntil: T + SPAN }),
    proState({ license: null, trialStartedAt: T, now: T + D, refUntil: T }),
    proState({ license: badKey, trialStartedAt: null, now: T + D, refUntil: null }),
    proState({ license: null, trialStartedAt: T - 30 * D, now: T + D, refUntil: null }),
  ], [
    { kind: 'pro' }, { kind: 'ref', until: T + SPAN }, { kind: 'ref', until: T + SPAN }, { kind: 'trial', daysLeft: 13 }, { kind: 'paused', reason: 'disabled' }, { kind: 'free', trialUsed: true },
  ])
  eq('ref precedence: under the pro lock only a paid key counts', [
    proState({ license: null, trialStartedAt: T, now: T + D, refUntil: T + SPAN, lockPro: true }),
    proState({ license: okKey, trialStartedAt: null, now: T + D, refUntil: T + SPAN, lockPro: true }),
  ], [{ kind: 'free', trialUsed: true }, { kind: 'pro' }])
  eq('ref precedence: Pro from friends is Pro, and its checkouts say so', [hasPro({ kind: 'ref', until: T }), checkoutPlan({ kind: 'ref', until: T }, true)], [true, 'ref'])
  eq('ref plan line', refPlanLine(new Date(2027, 6, 11, 12).getTime()), 'Pro from friends, until 11 Jul 2027')

  // Paid time
  eq('ref paid: a paid key stretches the last span once a day, or starts one after a gap', [
    notePaid([], T, false), notePaid([], T, true), notePaid([[T, T]], T + 12 * H, true), notePaid([[T, T]], T + 2 * D, true), notePaid([[T, T]], T + 20 * D, true), notePaid([[T, T + 5 * D]], T + D, true),
  ], [null, [[T, T]], null, [[T, T + 2 * D]], [[T, T], [T + 20 * D, T + 20 * D]], null])
  const many = Array.from({ length: PAID_SPANS_MAX }, (_, i) => [T + i * 40 * D, T + i * 40 * D] as Span)
  eq('ref paid: the newest 24 spans are kept, and junk is dropped', [
    notePaid(many, T + 2000 * D, true)?.length, notePaid(many, T + 2000 * D, true)?.[0][0], readSpans({ spans: [[T, T + D], [T + D, T], 'x', [5]] }), readSpans(null),
  ], [PAID_SPANS_MAX, T + 40 * D, [[T, T + D]], []])
  eq('ref paid: months saved behind a paid plan, in words', [
    bankedMs({ until: T + 100 * D, paid: [[T - 5 * D, T]], now: T }), bankedMs({ until: T + 100 * D, paid: [], now: T }), bankedMs({ until: null, paid: [[T, T]], now: T }),
    monthsWords(SPAN), monthsWords(SPAN / 6), monthsWords(2 * SPAN), monthsWords(0), monthsWords(1),
  ], [100 * D, 0, 0, '6 months', '1 month', '12 months', '0 months', '1 month'])

  // The cards
  const unseen = readSeen(undefined)
  eq('ref seen: reads back, junk as nothing seen', [unseen, readSeen({ wins: 2, gift: true, giftDay: 2 }), readSeen({ wins: -1, gift: 'yes', giftDay: 9 })], [
    { wins: 0, gift: false, giftDay: 0 }, { wins: 2, gift: true, giftDay: 2 }, { wins: 0, gift: false, giftDay: 3 },
  ])
  eq('ref gift: the days so far while the 6 months wait, within 30 days of the claim', [
    giftWaiting({ friend, days: noDays, now: T }),
    giftWaiting({ friend, days: twoDays, now: T + D }),
    giftWaiting({ friend, days: three, now: T + 47 * H }),
    giftWaiting({ friend: won, days: three, now: T + 3 * D }),
    giftWaiting({ friend, days: { ...three, settledAt: T + 3 * D }, now: T + 3 * D }),
    giftWaiting({ friend, days: oneDay, now: T + 31 * D }),
    giftWaiting({ friend: null, days: noDays, now: T }),
  ], [0, 2, 3, null, null, null, null])
  const wait = { friend, days: oneDay, seen: unseen, now: T, lockPro: false, welcoming: false }
  eq('ref gift card: day 1 and day 2, once each; never under the lock, on the welcome screen or once the months came', [
    giftWaitDay(wait),
    giftWaitDay({ ...wait, seen: { ...unseen, giftDay: 1 } }),
    giftWaitDay({ ...wait, days: twoDays, seen: { ...unseen, giftDay: 1 } }),
    giftWaitDay({ ...wait, days: twoDays, seen: { ...unseen, giftDay: 2 } }),
    giftWaitDay({ ...wait, days: three }),
    giftWaitDay({ ...wait, days: noDays }),
    giftWaitDay({ ...wait, lockPro: true }),
    giftWaitDay({ ...wait, welcoming: true }),
    giftWaitDay({ ...wait, friend: won }),
  ], [1, null, 2, null, null, null, null, null, null])
  eq('ref gift card: the words while the months wait', [
    giftWaitTitle('Sam'), giftWaitTitle(' '), giftDayLabel(1), giftWaitLine(1, true), giftWaitLine(2, false), giftWaitLine(0, false), giftWaitLine(3, false),
  ], [
    'Sam sent you 6 months of Pro',
    'A friend sent you 6 months of Pro',
    'Day 1 of 3',
    'Use Stackboard on 2 more days and the 6 months are yours. Your free trial keeps Pro on until then.',
    'Use Stackboard on 1 more day and the 6 months are yours.',
    'Use Stackboard on 3 more days and the 6 months are yours.',
    'Your 3 days are done, so the 6 months start on a new tab soon.',
  ])
  const wonCard = { friend: won, seen: unseen, now: T + 2 * D, lockPro: false, welcoming: false }
  eq("ref gift card: on the third day's answer, once, while the 6 months run", [
    giftWonDue(wonCard), giftWonDue({ ...wonCard, seen: { ...unseen, gift: true } }), giftWonDue({ ...wonCard, friend }), giftWonDue({ ...wonCard, now: T + 2 * D + SPAN }),
    giftWonDue({ ...wonCard, lockPro: true }), giftWonDue({ ...wonCard, welcoming: true }),
  ], [true, false, false, false, false, false])
  const julyEnd = new Date(2027, 6, 11, 12).getTime()
  eq('ref gift card: the words on the third day', [
    giftWonTitle({ name: 'Sam', until: julyEnd, banked: false }), giftWonTitle({ name: '', until: julyEnd, banked: false }), giftWonTitle({ name: 'Sam', until: julyEnd, banked: true }), GIFT_WON_LINE,
  ], [
    '6 months of Pro are yours, a gift from Sam, until 11 Jul 2027',
    '6 months of Pro are yours, a gift from a friend, until 11 Jul 2027',
    '6 months of Pro are yours, a gift from Sam, saved for when your paid plan ends',
    'Auto-archive, daily snapshots, to-do lists and more looks are all on.',
  ])
  eq('ref win card: each friend counted, once', [
    newWins({ status: st({ wins: [T, T + D, T + 2 * D] }), seen: { ...unseen, wins: 1 } }),
    newWins({ status: st({ wins: [T, T + D, T + 2 * D] }), seen: { ...unseen, wins: 3 } }),
    newWins({ status: null, seen: unseen }),
    winCardDue({ fresh: 1, lockPro: false, welcoming: false }), winCardDue({ fresh: 1, lockPro: true, welcoming: false }), winCardDue({ fresh: 0, lockPro: false, welcoming: false }),
  ], [2, 0, 0, true, false, false])
  eq('ref win card: the words for a first win, more on top, two at once, saved behind a paid plan, and for life', [
    winTitle({ count: 1, until: julyEnd, banked: false, lifetime: false, more: false }),
    winTitle({ count: 1, until: julyEnd, banked: false, lifetime: false, more: true }),
    winTitle({ count: 2, until: julyEnd, banked: false, lifetime: false, more: false }),
    winTitle({ count: 2, until: julyEnd, banked: false, lifetime: false, more: true }),
    winTitle({ count: 1, until: julyEnd, banked: true, lifetime: false, more: false }),
    winTitle({ count: 1, until: julyEnd, banked: false, lifetime: true, more: true }),
  ], [
    'A friend you invited is using Stackboard: 6 months of Pro for you, until 11 Jul 2027',
    'A friend you invited is using Stackboard: 6 more months of Pro for you, now until 11 Jul 2027',
    '2 friends you invited are using Stackboard: 12 months of Pro for you, until 11 Jul 2027',
    '2 friends you invited are using Stackboard: 12 more months of Pro for you, now until 11 Jul 2027',
    'A friend you invited is using Stackboard: 6 more months of Pro for you, saved for when your paid plan ends',
    'A friend you invited is using Stackboard. Thanks for sharing it!',
  ])
  eq('ref win card: "more" only on top of Pro from friends still running when the friend counted', [
    winAddsTime({ friend: null, status: st({ wins: [T] }), seenWins: 0, paid: [] }), // the first win
    winAddsTime({ friend: null, status: st({ wins: [T, T + 30 * D] }), seenWins: 1, paid: [] }), // the first's months still run
    winAddsTime({ friend: null, status: st({ wins: [T, T + 200 * D] }), seenWins: 1, paid: [] }), // they ran out first
    winAddsTime({ friend: null, status: st({ wins: [T, T + D] }), seenWins: 0, paid: [] }), // two at once, nothing before
    winAddsTime({ friend: { ...friend, wonAt: T - 10 * D }, status: st({ wins: [T] }), seenWins: 0, paid: [] }), // own 6 months as a friend
    winAddsTime({ friend: { ...friend, wonAt: T + D }, status: st({ wins: [T] }), seenWins: 0, paid: [] }), // own months came later
    winAddsTime({ friend: null, status: st({ wins: [T, T + 200 * D] }), seenWins: 1, paid: [[T + 10 * D, T + 60 * D]] }), // paid time held them
    winAddsTime({ friend: null, status: st({ wins: [T] }), seenWins: 1, paid: [] }), // nothing new
  ], [false, true, false, false, true, false, true, false])
  const ask = { trigger: 'win' as const, now: T, installedAt: T - 6 * D, opens: 20, marker: { shows: 0, at: 0 }, hasLink: false, cornerToday: false, lockPro: false, welcoming: false }
  eq('ref ask: after a win from day 5 and 15 new tabs, any new tab from day 10, twice, 14 days apart', [
    refAskDue(ask),
    refAskDue({ ...ask, trigger: 'load' }),
    refAskDue({ ...ask, trigger: 'load', installedAt: T - REF_ASK_ANY_TAB_AGE_MS }),
    refAskDue({ ...ask, installedAt: T - 4.9 * D }),
    refAskDue({ ...ask, opens: 14 }),
    refAskDue({ ...ask, marker: { shows: 1, at: T - 13 * D } }),
    refAskDue({ ...ask, marker: { shows: 1, at: T - 14 * D } }),
    refAskDue({ ...ask, marker: { shows: 2, at: T - 30 * D } }),
    refAskDue({ ...ask, marker: { shows: -1, at: T - 30 * D } }),
  ], [true, false, true, false, false, false, true, false, false])
  eq('ref ask: never with a link, on a day another card showed, under the lock or on the welcome screen', [
    refAskDue({ ...ask, hasLink: true }), refAskDue({ ...ask, cornerToday: true }), refAskDue({ ...ask, lockPro: true }), refAskDue({ ...ask, welcoming: true }),
  ], [false, false, false, false])
  eq('ref ask: its marker reads back, junk as never shown', [readAskMarker(null), readAskMarker('{"shows":1,"at":5}'), readAskMarker('junk'), readAskMarker('{"shows":"x","at":-2}')], [
    { shows: 0, at: 0 }, { shows: 1, at: 5 }, { shows: 0, at: 0 }, { shows: 0, at: 0 },
  ])
  eq("ref corner day: the day's record, and whether anything else showed", [
    noteCornerDay(null, '2026-12-07', 'whatsNew'),
    noteCornerDay('2026-12-07 whatsNew', '2026-12-07', 'rating'),
    noteCornerDay('2026-12-07 whatsNew', '2026-12-07', 'whatsNew'),
    noteCornerDay('2026-12-06 whatsNew,rating', '2026-12-07', 'refAsk'),
    cornerShownOn('2026-12-07 refAsk', '2026-12-07', 'refAsk'),
    cornerShownOn('2026-12-07 refAsk,moment', '2026-12-07', 'refAsk'),
    cornerShownOn('2026-12-06 moment', '2026-12-07', 'refAsk'),
    cornerShownOn(null, '2026-12-07', 'refAsk'),
    cornerShownOn('junk', '2026-12-07', 'refAsk'),
  ], ['2026-12-07 whatsNew', '2026-12-07 whatsNew,rating', null, '2026-12-07 refAsk', false, true, false, false, false])

  // The server, against an in-memory Blob store that counts what Vercel bills.
  type Kept = { data: unknown; etag: string }
  type WriteOpts = { etag?: string | null }
  const memoryStore = (counting: () => boolean = () => true) => {
    const files = new Map<string, Kept>()
    const ops = { advanced: 0, simple: 0 }
    let n = 0
    const clash = () => Object.assign(new Error('the file changed'), { conflict: true })
    return {
      files,
      ops,
      /** An uncached get: 1 simple operation, found or not. */
      async read(pathname: string) {
        if (counting()) ops.simple++
        const f = files.get(pathname)
        return f ? { data: JSON.parse(JSON.stringify(f.data)), etag: f.etag } : null
      },
      /** A put: 1 advanced operation, even when its condition fails. */
      async write(pathname: string, data: unknown, { etag }: WriteOpts = {}) {
        if (counting()) ops.advanced++
        const f = files.get(pathname)
        if (etag === null && f) throw clash()
        if (typeof etag === 'string' && f?.etag !== etag) throw clash()
        files.set(pathname, { data: JSON.parse(JSON.stringify(data)), etag: `"e${++n}"` })
      },
    }
  }
  type Store = ReturnType<typeof memoryStore>
  const sha = async (text: string) => createHash('sha256').update(text).digest('hex')
  const hmac = (salt: string) => async (text: string) => createHmac('sha256', salt).update(text).digest('hex')
  const server = (opts: { monthJoins?: number; salt?: string; store?: Pick<Store, 'read' | 'write'> } = {}) => {
    let now = T
    const store = memoryStore()
    const ref = createRef({ store: opts.store ?? store, hash: sha, mac: hmac(opts.salt ?? 'test-salt'), now: () => now, monthJoins: opts.monthJoins })
    return { store, ref, at: (t: number) => (now = t) }
  }
  const secret = (c: string) => c.repeat(22)
  const codeOf = (r: { body: unknown }) => (r.body as { code: string }).code
  const delta = (store: Store, before: { advanced: number; simple: number }) => ({ advanced: store.ops.advanced - before.advanced, simple: store.ops.simple - before.simple })
  const IP = '203.0.113.7'

  eq('ref server: the same rules as the extension', [SERVER_SPAN_MS === REF_SPAN_MS, SERVER_CAP === REF_CAP, SERVER_MIN_WAIT_MS === REF_MIN_WAIT_MS, SERVER_CODE_LENGTH], [true, true, true, 8])
  eq('ref server: codes and secrets read the same on both sides', [
    ...['ABCD2345', ' abcdi0l5 ', 'abcdefgu', 'abc', 42].map((c) => serverReadCode(c) === readCode(c)),
    ...[secret('a'), 'short', 'a+b/'.repeat(5) + 'cd'].map((s) => serverReadSecret(s) === readSecret(s)),
  ], [true, true, true, true, true, true, true, true])
  eq('ref server: 5 bits a character from the hash, Crockford', [base32('00000', 4), base32('ffffffffff', 8), base32('0842', 3), base32('zz', 2)], ['0000', 'zzzzzzzz', '111', ''])
  eq('ref server: the UTC day and month', [utcDay(Date.UTC(2027, 0, 31, 23, 59)), utcMonth(Date.UTC(2027, 0, 31, 23, 59)), utcMonth(Date.UTC(2027, 1, 1))], ['2027-01-31', '2027-01', '2027-02'])
  eq('ref server: a tally reads back sorted, one win per friend, 12 at most; junk as zeros', [
    readTally(null),
    readTally({ joined: 2.7, lastJoinAt: T, wins: [{ f: 'b', at: T + D }, { f: 'a', at: T }, { f: 'a', at: T + 5 * D }, { f: 5, at: T }, { f: 'c', at: -1 }] }),
    readTally({ joined: 20, wins: Array.from({ length: 14 }, (_, i) => ({ f: `f${i}`, at: T + i })) }).wins.length,
  ], [{ joined: 0, lastJoinAt: null, wins: [] }, { joined: 2, lastJoinAt: T, wins: [{ f: 'a', at: T }, { f: 'b', at: T + D }] }, 12])
  eq('ref server: a claim reads back, with its third day once it came', [
    readClaim({ code: 'ABCD2345', at: T }), readClaim({ code: 'abcd2345', at: T, wonAt: T + 2 * D, counted: false }), readClaim({ code: 'abcd2345', at: T, wonAt: T + 2 * D }), readClaim({ code: 'bad', at: T }), readClaim(null),
  ], [{ code: 'abcd2345', at: T }, { code: 'abcd2345', at: T, wonAt: T + 2 * D, counted: false }, { code: 'abcd2345', at: T, wonAt: T + 2 * D, counted: true }, null, null])

  {
    const { store, ref, at } = server()
    const made = await ref.create(secret('a'), IP)
    const code = codeOf(made)
    const again = await ref.create(secret('a'), IP)
    const salted = codeOf(await server({ salt: 'another-salt' }).ref.create(secret('a'), IP))
    const otherProfile = codeOf(await ref.create(secret('b'), IP))
    eq('ref server new: a link per profile, the same every time, made from the salt, with nothing stored', [
      made.status, readCode(code) === code, again.body, salted !== code, otherProfile !== code, store.files.size, { ...store.ops },
    ], [200, true, { code }, true, true, 0, { advanced: 0, simple: 0 }])
    const forged = [...'0123456789abcdefghjkmnpqrstvwxyz'].filter((c) => c !== code[7]).map((c) => code.slice(0, 7) + c)
    let forgedOk = 0
    for (const f of forged) if (((await ref.valid(f)).body as { valid: boolean }).valid) forgedOk++
    eq('ref server valid: a made link works, the same link with another last character never does, and nothing is read', [
      (await ref.valid(code)).body, (await ref.valid(code.toUpperCase())).body, (await ref.valid('bad')).body, forged.length, forgedOk, { ...store.ops },
    ], [{ valid: true }, { valid: true }, { valid: false }, 31, 0, { advanced: 0, simple: 0 }])
    let lucky = 0
    for (let i = 0; i < 3200; i++) if (((await ref.valid(base32(createHash('sha256').update(`random ${i}`).digest('hex'), 8))).body as { valid: boolean }).valid) lucky++
    eq('ref server valid: about 1 random code in 32 passes the check character (a join to one claims a link nobody holds)', lucky > 60 && lucky < 140, true)

    eq('ref server join: never your own link or a link not made here, and neither reads anything', [await ref.join(code, secret('a'), IP), await ref.join(forged[0], secret('b'), IP), { ...store.ops }], [
      { status: 403, body: { ok: false, reason: 'own' } }, { status: 404, body: { ok: false, reason: 'invalid' } }, { advanced: 0, simple: 0 },
    ])
    const joined = await ref.join(code, secret('b'), IP)
    eq('ref server join: a new friend joins now, for 3 reads and 3 writes (the claim, the month, the tally)', [joined, { ...store.ops }], [{ status: 200, body: { at: T } }, { advanced: 3, simple: 3 }])
    at(T + H)
    const other = codeOf(await ref.create(secret('c'), IP))
    let before = { ...store.ops }
    const sameAgain = await ref.join(code, secret('b'), IP)
    const otherLink = await ref.join(other, secret('b'), IP)
    eq('ref server join: one claim per profile; the same claim again (a lost answer) gets the same answer; one read each', [sameAgain, otherLink, delta(store, before)], [
      { status: 200, body: { at: T } }, { status: 409, body: { ok: false, reason: 'claimed' } }, { advanced: 0, simple: 2 },
    ])

    eq('ref server activate: only a friend who joined that link', [(await ref.activate(code, secret('d'), IP)).body, (await ref.activate(other, secret('b'), IP)).body], [
      { ok: false, reason: 'not-joined' }, { ok: false, reason: 'not-joined' },
    ])
    at(T + 47 * H)
    eq('ref server activate: not before 48 hours', await ref.activate(code, secret('b'), IP), { status: 425, body: { ok: false, reason: 'early' } })
    at(T + 48 * H)
    before = { ...store.ops }
    const won1 = await ref.activate(code, secret('b'), IP)
    const cost = delta(store, before)
    eq("ref server activate: from 48 hours the friend's 6 months start and count for the link, for 2 reads and 2 writes", [won1, cost], [
      { status: 200, body: { at: T + 48 * H, until: T + 48 * H + SPAN, counted: true } }, { advanced: 2, simple: 2 },
    ])
    at(T + 50 * H)
    before = { ...store.ops }
    eq('ref server activate: asking again (a lost answer) gets the same answer for one read', [await ref.activate(code, secret('b'), IP), delta(store, before)], [won1, { advanced: 0, simple: 1 }])

    before = { ...store.ops }
    eq('ref server status: the link, who joined, who counted and until when, for one read', [(await ref.status(secret('a'))).body, delta(store, before)], [
      { code, joined: 1, wins: [T + 48 * H], until: T + 48 * H + SPAN }, { advanced: 0, simple: 1 },
    ])
    eq('ref server status: a link nobody joined', (await ref.status(secret('e'))).body, { code: codeOf(await ref.create(secret('e'), IP)), joined: 0, wins: [], until: null })
    eq('ref server: malformed calls are refused', [
      (await ref.create('x', IP)).status, (await ref.join(code, 'x', IP)).status, (await ref.join('bad', secret('b'), IP)).status, (await ref.activate('bad', secret('b'), IP)).status, (await ref.status(5)).status,
    ], [400, 400, 400, 400, 400])
    const kept = [...store.files.keys()].join('\n') + JSON.stringify([...store.files.values()])
    eq('ref server: no secret and no IP address in anything kept', [kept.includes(secret('a')), kept.includes(secret('b')), kept.includes(IP), kept.includes('203.0.113')], [false, false, false, false])
    eq('ref server: what is kept, by path', [...store.files.keys()].map((p) => p.replace(/[0-9a-f]{32}/, '<profile>').replace(code, '<code>')).sort(), ['ref/f/<profile>.json', `ref/m/${utcMonth(T)}.json`, 'ref/s/<code>.json'])
  }

  {
    // The month's cap on joins: the next claim answers "off" until the month turns.
    const { ref, at } = server({ monthJoins: 2 })
    const code = codeOf(await ref.create(secret('a'), IP))
    at(Date.UTC(2027, 0, 30))
    const answers: { status: number; body: unknown }[] = []
    for (const [i, f] of ['b', 'c', 'd'].entries()) answers.push(await ref.join(code, secret(f), `198.51.100.${i}`))
    at(Date.UTC(2027, 1, 1, 0, 5))
    const nextMonth = await ref.join(code, secret('d'), '198.51.100.9')
    eq("ref server month: joins stop at the month's cap and start again the next month", [answers.map((a) => a.status), answers[2].body, nextMonth.status], [
      [200, 200, 503], { ok: false, reason: 'off', full: true }, 200,
    ])
  }

  {
    // 13 friends reach their third day: 12 count for the link, and the 13th still gets their own 6 months.
    const { ref, at } = server()
    const code = codeOf(await ref.create(secret('a'), IP))
    const friends = 'bcdefghijklmn'.split('')
    for (const [i, f] of friends.entries()) {
      at(T + i * H)
      await ref.join(code, secret(f), `198.51.100.${i}`)
    }
    const answers: { status: number; body: unknown }[] = []
    for (const [i, f] of friends.entries()) {
      at(T + 20 * D + i * H)
      answers.push(await ref.activate(code, secret(f), `198.51.100.${i}`))
    }
    const s = (await ref.status(secret('a'))).body as { joined: number; wins: number[]; until: number }
    eq('ref server cap: 12 friends count for a link; the 13th still gets their own 6 months', [
      answers.filter((a) => (a.body as { counted?: boolean }).counted === true).length, answers[12], s.joined, s.wins.length, s.until,
    ], [12, { status: 200, body: { at: T + 20 * D + 12 * H, until: T + 20 * D + 12 * H + SPAN, counted: false } }, 13, 12, chainUntil(s.wins)])
  }

  {
    // Two calls cross on a tally: the write that loses reads again and adds to the other; one that
    // keeps losing gives up as busy (the extension tries again later).
    const inner = memoryStore()
    let crossings = 0
    const racing = {
      read: inner.read,
      async write(pathname: string, data: unknown, o: WriteOpts = {}) {
        if (pathname.startsWith('ref/s/') && o.etag !== undefined && crossings > 0) {
          crossings--
          await inner.write(pathname, { joined: 5, lastJoinAt: T - D, wins: [] })
        }
        return inner.write(pathname, data, o)
      },
    }
    const { ref } = server({ store: racing })
    const code = codeOf(await ref.create(secret('a'), IP))
    crossings = 1
    const crossed = await ref.join(code, secret('b'), IP)
    const tally = inner.files.get(`ref/s/${code}.json`)?.data
    crossings = 3
    const busy = await ref.join(code, secret('c'), IP).then(() => false, (err: { busy?: boolean }) => err?.busy === true)
    eq('ref server tally: a write that crosses another reads again and adds to it; one that keeps crossing is busy', [crossed.status, tally, busy], [200, { joined: 6, lastJoinAt: T, wins: [] }, true])
  }

  {
    // A connection's calls a day, counted in memory: new links, joins, third days and status checks.
    // The link check has no cap, and a refused call costs no Blob operation.
    const { store, ref, at } = server()
    const code = codeOf(await ref.create(secret('a'), '198.51.100.1'))
    const made: number[] = []
    for (let i = 0; i < IP_CAPS.new + 1; i++) made.push((await ref.create(secret(String.fromCharCode(98 + i)), IP)).status)
    const elsewhere = (await ref.create(secret('x'), '198.51.100.99')).status
    const joins: number[] = []
    for (let i = 0; i < IP_CAPS.join + 1; i++) joins.push((await ref.join(code, secret(String.fromCharCode(65 + i)), '192.0.2.1')).status)
    const OFFICE = '198.51.100.7'
    const statuses: number[] = []
    for (let i = 0; i < IP_CAPS.status; i++) statuses.push((await ref.status(secret(String.fromCharCode(97 + (i % 5))), OFFICE)).status)
    const beforeRefused = { ...store.ops }
    const refused = (await ref.status(secret('a'), OFFICE)).status
    const refusedCost = delta(store, beforeRefused)
    const otherAddress = (await ref.status(secret('a'), '198.51.100.8')).status
    let validOk = 0
    for (let i = 0; i < 100; i++) if (((await ref.valid(code)).body as { valid: boolean }).valid) validOk++
    at(T + D)
    const tomorrow = (await ref.create(secret('y'), IP)).status
    const statusTomorrow = (await ref.status(secret('a'), OFFICE)).status
    eq('ref server caps: 10 new links and 10 joins a day per connection, then 429 until the next UTC day', [
      made.filter((x) => x === 200).length, made[IP_CAPS.new], elsewhere, joins.filter((x) => x === 200).length, joins[IP_CAPS.join], tomorrow,
    ], [10, 429, 200, 10, 429, 200])
    eq('ref server caps: 60 status checks a day per connection, the 61st refused at no Blob cost; another address and the next day are fine', [
      IP_CAPS.status, statuses.filter((x) => x === 200).length, refused, refusedCost, otherAddress, statusTomorrow,
    ], [60, 60, 429, { advanced: 0, simple: 0 }, 200, 200])
    eq('ref server caps: none on the link check, and none kept in storage', [validOk, Object.keys(IP_CAPS), [...store.files.keys()].some((p) => !/^ref\/(s|f|m)\//.test(p))], [
      100, ['new', 'join', 'activate', 'status'], false,
    ])
  }

  {
    // The connection a cap counts: an IPv4 address, or an IPv6 address's first 64 bits, so a machine
    // that takes a new IPv6 address for every call is still one connection.
    eq('ref server caps: IPv4 as is, IPv6 by its first 64 bits', [
      ipKey('203.0.113.7'), ipKey('::ffff:203.0.113.7'), ipKey(''), ipKey(undefined),
      ipKey('2001:0db8:0001:0002:0003:0004:0005:0006'), ipKey('2001:db8:1:2:aaaa::1'), ipKey('2001:DB8:1:2::'), ipKey('2001:db8:1:3::1'), ipKey('::1'), ipKey('2001:db8::'),
    ], [
      '203.0.113.7', '203.0.113.7', 'unknown', 'unknown',
      '2001:db8:1:2::/64', '2001:db8:1:2::/64', '2001:db8:1:2::/64', '2001:db8:1:3::/64', '0:0:0:0::/64', '2001:db8:0:0::/64',
    ])
    const { ref } = server()
    const hops: number[] = []
    for (let i = 0; i <= IP_CAPS.status; i++) hops.push((await ref.status(secret('a'), `2001:db8:1:2:${(i + 1).toString(16)}::${i}`)).status)
    const nextNetwork = (await ref.status(secret('a'), '2001:db8:1:3::1')).status
    eq('ref server caps: hopping between addresses in one IPv6 /64 still counts as one connection', [hops.filter((x) => x === 200).length, hops[IP_CAPS.status], nextNetwork], [60, 429, 200])
  }

  {
    // A simulated month against the Hobby plan's Blob allowance (2,000 advanced and 10,000 simple
    // operations a month, shared with free AI tidy, /api/bye and /api/why; the budget here is 400
    // and 3,000). 1,000 people have a link: 200 share it this month and, at the same pace, 226 did in
    // the 35 days before (their checks run on into this month); 50 share again a week on, and 574
    // never share.
    // 50 friends join and 30 reach their third day, with the calls that go wrong: lost answers, a
    // clock running 3 hours ahead, a second claim, and 150 visits to the page without a claim. The
    // extension's own rules (refPlan) decide when each call goes out; only calls inside the month
    // are counted.
    const M0 = new Date(2027, 2, 1).getTime()
    const M1 = new Date(2027, 3, 1).getTime()
    let clock = M0 - 45 * D
    const store = memoryStore(() => clock >= M0 && clock < M1)
    const touched = new Set<string>()
    const watched = new Proxy(store, {
      get(target, key) {
        touched.add(String(key))
        return (target as unknown as Record<string | symbol, unknown>)[key]
      },
    })
    const ref = createRef({ store: watched, hash: sha, mac: hmac('sim-salt'), now: () => clock })
    const inMonth = (t: number) => t >= M0 && t < M1
    const calls = { status: 0, statusBackground: 0, statusOpen: 0, joins: 0, activations: 0, early: 0, replays: 0, valid: 0, refused: 0 }
    const perDay = new Map<string, number>() // status checks a profile made in a UTC day, inside the month or not

    type Linker = { secret: string; ip: string; code: string; sharedAt: number | null; checkedAt: number; triedAt: number | null; calls: number }
    const linkers: Linker[] = Array.from({ length: 1000 }, (_, i) => ({
      secret: `L${String(i).padStart(4, '0')}`.padEnd(22, 'x'),
      ip: `10.${i >> 8}.${i & 255}.1`,
      code: '',
      sharedAt: null,
      checkedAt: 0,
      triedAt: null,
      calls: 0,
    }))
    const NOW = 200
    const BEFORE = 226
    const firstShare = (i: number) => (i < NOW ? M0 + Math.floor((i * 30 * 24) / NOW) * H : M0 - 35 * D + Math.floor(((i - NOW) * 35 * 24) / BEFORE) * H) + 10 * MIN
    for (const [i, l] of linkers.entries()) {
      const shares: number[] = []
      const opens: number[] = []
      const sharer = i < NOW + BEFORE
      const made = sharer ? firstShare(i) - 2 * MIN : M0 - 31 * D + ((i * 104729) % (61 * 24)) * H
      if (sharer) {
        const s = firstShare(i)
        shares.push(s)
        if (i < 50) shares.push(s + (6 + (i % 5)) * D) // shares again a week on
        if (i >= 50 && i < 70) shares.push(s + 10 * MIN) // a second tap on Copy
        for (const t of shares) opens.push(t - MIN) // the section is open while sharing
        if (i < NOW) opens.push(s + 2 * D + ((i * 13) % 48) * H, s + 9 * D + ((i * 29) % 48) * H)
        else opens.push(M0 + ((i * 31) % (28 * 24)) * H)
      } else {
        opens.push(made + MIN) // made a link once, never shared it
      }
      const events: [number, 'make' | 'open' | 'share' | 'tab'][] = [[made, 'make']]
      for (const t of shares) events.push([t, 'share'])
      for (const t of opens) events.push([t, 'open'])
      for (let day = 0; day < 76; day++) for (const h of [8, 13, 20]) events.push([M0 - 45 * D + day * D + h * H + (i % 50) * MIN, 'tab'])
      events.sort((a, b) => a[0] - b[0] || (a[1] === 'make' ? -1 : b[1] === 'make' ? 1 : 0))
      const ask = async (t: number, why: 'background' | 'open') => {
        clock = t
        const r = await ref.status(l.secret, l.ip)
        l.calls++
        const day = `${i}:${utcDay(t)}`
        perDay.set(day, (perDay.get(day) ?? 0) + 1)
        if (r.status === 429) calls.refused++
        if (inMonth(t)) {
          calls.status++
          calls[why === 'open' ? 'statusOpen' : 'statusBackground']++
        }
        const s = r.status === 200 ? readStatus(r.body, t) : null
        if (s) {
          l.checkedAt = s.checkedAt
          l.triedAt = null
        } else l.triedAt = t
      }
      for (const [t, kind] of events) {
        if (t >= M1) break
        if (kind === 'make') {
          clock = t
          l.code = codeOf(await ref.create(l.secret, l.ip))
        } else if (!l.code) continue
        else if (kind === 'share') {
          if (shareToNote(l.sharedAt, t)) l.sharedAt = t
        } else if (kind === 'open') {
          if (openCheckDue({ sharedAt: l.sharedAt, checkedAt: l.checkedAt, now: t, triedAt: l.triedAt })) await ask(t, 'open')
        } else if (statusDue({ sharedAt: l.sharedAt, checkedAt: l.checkedAt, now: t, triedAt: l.triedAt })) await ask(t, 'background')
      }
    }

    // The friends. Each lands on the page (a code check), and the service worker claims the link.
    // Winners open Stackboard on 3 different days; the rest stop after 2.
    type Friend = { secret: string; ip: string; code: string; joinAt: number; skew: number; tabs: number[]; dupJoin: boolean; lostAnswer: boolean }
    const friends: Friend[] = Array.from({ length: 50 }, (_, j) => {
      const winner = j < 30
      const owner = linkers[NOW + ((j * 3) % BEFORE)]
      const joinAt = winner ? new Date(2027, 2, 1 + Math.floor((j * 21) / 30), 10 + (j % 3) * 3, 15).getTime() : new Date(2027, 2, 5 + (j - 30), 12, 15).getTime()
      const skew = winner && j % 5 === 3 ? 3 * H : 0
      const tabs = winner
        ? [joinAt + 5 * MIN, joinAt + D + 5 * MIN, ...(skew ? [joinAt + 46 * H] : []), joinAt + 48 * H + 5 * MIN, joinAt + 3 * D, joinAt + 4 * D]
        : [joinAt + 5 * MIN, joinAt + D + 5 * MIN]
      return { secret: `F${String(j).padStart(3, '0')}`.padEnd(22, 'y'), ip: `172.16.${j}.1`, code: owner.code, joinAt, skew, tabs, dupJoin: j % 5 === 2, lostAnswer: winner && j % 5 === 1 }
    })
    let wins = 0
    const answers: number[] = []
    for (const [j, fr] of friends.entries()) {
      clock = fr.joinAt - 2 * MIN
      if (((await ref.valid(fr.code)).body as { valid: boolean }).valid) calls.valid++
      clock = fr.joinAt
      const joined = await ref.join(fr.code, fr.secret, fr.ip)
      calls.joins++
      if (fr.dupJoin) {
        // The answer got lost: the page is opened again and claims again.
        clock = fr.joinAt + 2 * MIN
        answers.push((await ref.join(fr.code, fr.secret, fr.ip)).status)
      }
      if (j >= 40 && j < 45) {
        // A second friend's link a day later: one claim per profile.
        clock = fr.joinAt + D
        answers.push((await ref.join(friends[j - 40].code, fr.secret, fr.ip)).status)
      }
      if (joined.status !== 200) continue
      let me: RefFriend = { code: fr.code, name: '', at: serverTime((joined.body as { at: number }).at, fr.joinAt + fr.skew) }
      let days: RefDays = readDays(undefined)
      let triedAt: number | null = null
      let lost = false
      for (const t of fr.tabs) {
        const local = t + fr.skew
        if (me.wonAt) break
        const today = dayToNote({ friend: me, days, now: local })
        if (today) days = { ...days, days: [...days.days, today].sort() }
        if (!activateDue({ friend: me, days, now: local, triedAt })) continue
        clock = t
        const r = await ref.activate(me.code, fr.secret, fr.ip)
        const at = (r.body as { at?: unknown }).at
        if (r.status === 200 && fr.lostAnswer && !lost) {
          // The answer never reached the extension, so it asks again on a new tab an hour or more on.
          lost = true
          triedAt = local
          continue
        }
        if (r.status === 425) calls.early++
        if (r.status === 200 && typeof at === 'number') {
          if (lost) calls.replays++
          me = { ...me, wonAt: serverTime(at, local) }
          days = { ...days, settledAt: local }
          wins++
        } else if (r.status === 0 || r.status >= 500 || r.status === 425 || r.status === 429) triedAt = local
        else days = { ...days, settledAt: local }
      }
    }
    // 150 visits to an invite page that end without a claim (no install, or a link someone mistyped).
    for (let k = 0; k < 150; k++) {
      clock = M0 + k * 4 * H
      const c = k % 3 ? linkers[k].code : `${linkers[k].code.slice(0, 7)}${linkers[k].code[7] === '0' ? '1' : '0'}`
      await ref.valid(c)
      calls.valid++
    }

    const sharers = linkers.slice(0, NOW + BEFORE)
    const quiet = linkers.slice(NOW + BEFORE)
    const counted = { ...store.ops }
    console.log(
      `      simulated month: ${counted.advanced} advanced operations (budget 400) and ${counted.simple} simple (budget 3,000); ` +
        `${calls.status} status checks (${calls.statusBackground} on new tabs, ${calls.statusOpen} on opening the section), ${calls.joins} joins, ${wins} third days, ` +
        `${calls.early} early, ${calls.replays} repeated after a lost answer, ${answers.length} second claims, ${calls.valid} code checks at no cost`,
    )
    eq('ref budget: the simulated month stays within 400 advanced and 3,000 simple operations', [counted.advanced <= 400, counted.simple <= 3000], [true, true])
    eq('ref budget: 50 joins and 30 third days (6 early by the clock, 6 asked again), second claims answered from the claim', [
      calls.joins, wins, calls.early, calls.replays, answers.filter((s) => s === 200).length, answers.filter((s) => s === 409).length,
    ], [50, 30, 6, 6, 10, 5])
    eq('ref budget: writes are joins (3 each) and third days (2 each); nothing lists', [counted.advanced, [...touched].filter((k) => k !== 'read' && k !== 'write')], [50 * 3 + 30 * 2, []])
    eq('ref budget: a link never shared is never checked; a shared one is, at most 6 times a share plus the section opens', [
      quiet.reduce((n, l) => n + l.calls, 0),
      sharers.filter((_, i) => firstShare(i) < M1 - 2 * D).every((l) => l.calls >= 1),
      Math.max(...sharers.map((l) => l.calls)) <= 2 * 6 + 4,
    ], [0, true, true])
    // The status cap counts a connection's checks a day. Each profile here has its own address, so
    // its busiest day shows how many profiles could share one before any check is refused.
    const busiest = Math.max(...perDay.values())
    console.log(`      busiest profile: ${busiest} status checks in a UTC day (cap ${IP_CAPS.status} a connection), ${calls.refused} refused`)
    eq('ref budget: no status check refused, and even the busiest day leaves room for 10 such profiles behind one address', [calls.refused, busiest * 10 <= IP_CAPS.status], [0, true])
  }

  // The words: no dashes or dots between words, no "X, not Y", nothing about ratings, reviews or
  // contests, the friend's words never promise AI tidy (it needs a paid key), and "settled in" is gone.
  const friendWords = [
    giftWaitTitle('Sam'), giftWaitLine(1, true), giftWaitLine(2, false), giftWaitLine(3, false), giftDayLabel(2),
    giftWonTitle({ name: 'Sam', until: julyEnd, banked: false }), giftWonTitle({ name: 'Sam', until: julyEnd, banked: true }), GIFT_WON_LINE,
    SHARE_TEXT, SHARE_SUBJECT, ...FRIEND_GETS.flatMap((f) => [f.title, f.line]), REF_COPY.headline, ...REF_COPY.steps, REF_COPY.askLine,
  ]
  const words = [
    ...Object.values(REF_COPY).flat(),
    ...friendWords,
    refPlanLine(julyEnd),
    winTitle({ count: 1, until: julyEnd, banked: false, lifetime: false, more: false }),
    winTitle({ count: 1, until: julyEnd, banked: false, lifetime: false, more: true }),
    winTitle({ count: 2, until: julyEnd, banked: true, lifetime: false, more: false }),
    winTitle({ count: 1, until: julyEnd, banked: false, lifetime: true, more: false }),
  ]
  eq('referral copy: no em dashes or middle dots', words.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('referral copy: no "X, not Y" contrasts', words.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
  eq('referral copy: nothing tied to ratings, reviews, contests or giveaways', words.filter((w) => /\b(rat(e|ing)|reviews?|stars?|contest|giveaway|sweepstake|win a)\b/i.test(w)), [])
  eq("referral copy: the friend's words never promise AI", friendWords.filter((w) => /\bAI\b/.test(w)), [])
  eq('referral copy: "settled in" is gone', words.filter((w) => /settle/i.test(w)), [])
  eq('referral copy: the terms state the cap and the 3 days', [REF_COPY.terms.includes('for up to 12 friends (6 years)'), REF_COPY.terms.includes('on 3 different days within 30 days')], [true, true])
  eq('referral copy: the three steps', REF_COPY.steps, ['Share your link', 'Your friend uses Stackboard on 3 different days', 'You both get 6 months of Pro'])
}

// ---------- Firefox port: separators, plain address-bar text, the store label (AMO names: tests/firefox.test.ts) ----------
import { mapTree as ffMapTree, isSeparator } from '../src/lib/folderPlan'
import { planFolder as ffPlanFolder } from '../src/lib/importPlan'
import { defaultGoDescription, goDescription as ffGoDescription, plainDescription } from '../src/lib/goLinks'
import { checkoutUrl as ffCheckoutUrl } from '../src/lib/proPlan'
import { TIDY_ERRORS as ffTidyErrors } from '../src/lib/tidyPlan'
import { BROWSER, IS_FIREFOX, RATE_PAGE, STORE_NAME, STORE_PAGE, isDevBuild, isEdgeStoreUpdateUrl, isEdgeUserAgent, systemFromUserAgent } from '../src/lib/platform'
import { chromiumOrigin, extensionOrigin } from '../site/api/_lib/origins.js'
import { askConsent, hasConsent } from '../src/lib/dataConsent'
{
  // Firefox separators carry type 'separator' and the url "data:": the board shows them nowhere.
  const sep = (id: string, index: number) => ({ id, title: '', url: 'data:', type: 'separator', index })
  const t = ffMapTree({
    id: 'root',
    title: 'Stackboard',
    children: [
      {
        id: 'sp',
        title: '\u{1F4C1} Work',
        index: 0,
        children: [
          {
            id: 'st',
            title: 'Docs',
            index: 0,
            children: [
              { id: 'a', title: 'A', url: 'https://a.example/', index: 0 },
              sep('s1', 1),
              { id: 'f', title: 'Inner', index: 2, children: [sep('s2', 0), { id: 'c', title: 'C', url: 'https://c.example/', index: 1 }] },
              { id: 'b', title: 'B', url: 'https://b.example/', index: 3 },
            ],
          },
          sep('s3', 1),
        ],
      },
      sep('s4', 1),
    ],
  })
  const st = t.spaces[0]?.stacks[0]
  eq(
    'firefox: separators are no space, stack, folder or link',
    [t.spaces.length, t.spaces[0].stacks.length, st.bookmarks.map((b) => b.title), st.folders?.map((f) => [f.title, f.bookmarks.map((b) => b.title)])],
    [1, 1, ['A', 'B'], [['Inner', ['C']]]],
  )
  eq('firefox: a link keeps its index among all children, separators included', st.bookmarks.map((b) => b.index), [0, 3])
  eq('firefox: isSeparator', [isSeparator({ type: 'separator' }), isSeparator({ type: 'bookmark' }), isSeparator({})], [true, false, false])

  // The Bookmarks Menu of a new Firefox profile, as an import source.
  const plan = ffPlanFolder(
    {
      id: 'menu________',
      title: 'Bookmarks Menu',
      children: [
        { id: 'x', title: 'X', url: 'https://x.example/', type: 'bookmark' },
        { id: 'm1', title: '', url: 'data:', type: 'separator' },
        { id: 'js', title: 'Bookmarklet', url: 'javascript:void(0)', type: 'bookmark' },
        {
          id: 'moz',
          title: 'Mozilla Firefox',
          type: 'folder',
          children: [
            { id: 'y', title: 'Get Help', url: 'https://support.mozilla.org/', type: 'bookmark' },
            { id: 'm2', title: '', url: 'data:', type: 'separator' },
          ],
        },
      ],
    },
    { name: 'Bookmarks Menu', emoji: '\u{1F4C1}', looseTitle: 'Links' },
  )
  eq(
    'firefox import: separators are skipped silently, a bookmarklet still counts as skipped',
    [plan.links, plan.skipped, plan.space.stacks.map((s) => [s.title, s.links.length])],
    [2, 1, [['Links', 1], ['Mozilla Firefox', 1]]],
  )

  // The address bar: Chrome reads the markup, Firefox shows the text as it is.
  const xml = ffGoDescription({ name: 'jira', title: 'jira', url: 'https://jira.example.com/', from: 'policy' }, 'JI')
  eq('firefox go: the markup comes off for Firefox', plainDescription(xml), 'go/jira From your company jira.example.com')
  eq('firefox go: entities come back as text', plainDescription('A &amp; B &lt;x&gt; &quot;q&quot; &apos;s'), 'A & B <x> "q" \'s')
  eq('firefox go: Chrome keeps its default line word for word', defaultGoDescription(false), 'Open the Stackboard link that best matches <match>%s</match>, or search the web for it')
  eq('firefox go: Firefox gets plain text with no %s', /[<>%]/.test(defaultGoDescription(true)), false)

  // Store labels: the Firefox build says where a checkout came from; Chrome's labels don't change.
  const now = Date.UTC(2026, 10, 16)
  const ff = new URL(ffCheckoutUrl(false, now, { surface: 'settings', plan: 'free', version: '0.9.6', firefox: true }))
  const cr = new URL(ffCheckoutUrl(false, now, { surface: 'settings', plan: 'free', version: '0.9.6' }))
  const ffDev = new URL(ffCheckoutUrl(false, now, { surface: 'settings', plan: 'free', version: '0.9.6', firefox: true, dev: true }))
  eq(
    'firefox checkout: utm_source per store, dev wins',
    [ff.searchParams.get('utm_source'), cr.searchParams.get('utm_source'), ffDev.searchParams.get('utm_source')],
    ['extension-firefox', 'extension', 'extension-dev'],
  )
  eq('firefox tidy: a declined consent has its own words', ffTidyErrors.consent.startsWith('Nothing was sent'), true)

  // Outside an extension (this test, vite preview) everything answers as Chrome, and consent never blocks.
  eq(
    'platform: outside Firefox it is Chrome',
    [IS_FIREFOX, BROWSER, STORE_NAME, STORE_PAGE, RATE_PAGE, isDevBuild()],
    [
      false,
      'Chrome',
      'the Chrome Web Store',
      'https://chromewebstore.google.com/detail/bgcedhchngcopaefchpkbhioagknnpma',
      'https://chromewebstore.google.com/detail/bgcedhchngcopaefchpkbhioagknnpma/reviews',
      false,
    ],
  )
  const consent = await Promise.all([hasConsent(['bookmarksInfo']), askConsent(['authenticationInfo'])])
  eq('consent: Chrome never asks and never blocks', consent, [true, true])
  eq(
    'platform: the system from a Firefox user agent',
    [
      systemFromUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:160.0) Gecko/20100101 Firefox/160.0'),
      systemFromUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:160.0) Gecko/20100101 Firefox/160.0'),
      systemFromUserAgent('Mozilla/5.0 (X11; Linux x86_64; rv:160.0) Gecko/20100101 Firefox/160.0'),
      systemFromUserAgent('Mozilla/5.0 (Android 15; Mobile; rv:160.0) Gecko/160.0 Firefox/160.0'),
      systemFromUserAgent('curl/8'),
    ],
    ['Windows', 'macOS', 'Linux', 'Android', null],
  )

  // Edge Add-ons listing: the browser from its user agent, the store from the update address it writes.
  eq(
    'platform: Edge on a computer, not Chrome, Opera or Edge on a phone',
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 OPR/125.0.0.0',
      'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36 EdgA/159.0.0.0',
    ].map(isEdgeUserAgent),
    [true, false, false, false],
  )
  eq(
    'platform: installed from Edge Add-ons, by the update address',
    ['https://edge.microsoft.com/extensionwebstorebase/v1/crx', 'https://clients2.google.com/service/update2/crx', 'https://example.com/?x=edge.microsoft.com', undefined, 7].map(isEdgeStoreUpdateUrl),
    [true, false, false, false, false],
  )

  // The server's side: who may call the extension-only APIs (site/api/_lib/origins.js).
  const chromeOrigin = 'chrome-extension://bgcedhchngcopaefchpkbhioagknnpma'
  const firefoxOrigin = 'moz-extension://7a6f3c2e-1b4d-4e8f-9a0b-5c6d7e8f9a0b'
  const strangers = ['chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'https://getstackboard.com', 'moz-extension://nope', `${firefoxOrigin}.example.com`, `https://x.test/${firefoxOrigin}`, 'null', '', undefined]
  eq('origins: Tidy and the feedback answer take Chrome and Firefox pages', [chromeOrigin, firefoxOrigin].map(extensionOrigin), [true, true])
  eq('origins: AI pick and invites take no Firefox page', [chromeOrigin, firefoxOrigin].map(chromiumOrigin), [true, false])
  eq('origins: nobody else gets in', strangers.map((o) => extensionOrigin(o) || chromiumOrigin(o)), strangers.map(() => false))

  // The copy rules hold for the new words too.
  const ffWords = [ffTidyErrors.consent, defaultGoDescription(true)]
  eq('firefox copy: no em dashes or middle dots', ffWords.filter((w) => [0x2014, 0x2013, 0xb7].some((c) => w.includes(String.fromCharCode(c)))), [])
  eq('firefox copy: no "X, not Y" contrasts', ffWords.filter((w) => /, not |\bnot just\b|\bnot only\b|\brather than\b/i.test(w)), [])
}

// ---------- 0.9.16: tidy's markers, the redraw during a long run, taking an import back, clean-up's ticks ----------
import { BURST_MAX_MS, BURST_MS, makeBurst } from '../src/lib/burst'
import { removeWritten, type TakeBackApi } from '../src/lib/importChrome'
import { keepACopy } from '../src/lib/cleanupPlan'
{
  type N = { id: string; title: string; url?: string; parent?: string; kids: string[] }
  const mem = new Map<string, N>()
  let seq = 0
  const put = (title: string, parentId?: string, url?: string) => {
    const id = `n${++seq}`
    mem.set(id, { id, title, url, parent: parentId, kids: [] })
    if (parentId) mem.get(parentId)!.kids.push(id)
    return id
  }
  const drop = (id: string) => {
    const n = mem.get(id)!
    if (n.kids.length) throw new Error("Can't remove non-empty folder")
    if (n.parent) mem.get(n.parent)!.kids = mem.get(n.parent)!.kids.filter((k) => k !== id)
    mem.delete(id)
  }
  const dropTree = (id: string) => {
    for (const k of [...mem.get(id)!.kids]) dropTree(k)
    drop(id)
  }
  const shape = (id: string): unknown => {
    const n = mem.get(id)!
    return n.url ? n.title : { [n.title]: n.kids.map(shape) }
  }
  type Sub = { id: string; title: string; url?: string; children?: Sub[] }
  const sub = (id: string): Sub => {
    const n = mem.get(id)!
    return { id, title: n.title, ...(n.url ? { url: n.url } : { children: n.kids.map(sub) }) }
  }
  const api = {
    get: async (id: string) => {
      if (!mem.has(id)) throw new Error("Can't find bookmark for id.")
      return [{ id, parentId: mem.get(id)!.parent }]
    },
    getChildren: async (id: string) => mem.get(id)!.kids.map((k) => ({ id: k, title: mem.get(k)!.title, url: mem.get(k)!.url })),
    getSubTree: async (id: string) => [sub(id)],
    create: async (a: { parentId: string; index?: number; title: string; url?: string }) => {
      const id = put(a.title, a.parentId, a.url)
      if (a.index !== undefined) {
        const kids = mem.get(a.parentId)!.kids
        kids.splice(a.index, 0, kids.pop()!)
      }
      return { id }
    },
    move: async (id: string, d: { parentId: string; index?: number }) => {
      const n = mem.get(id)!
      const from = mem.get(n.parent!)!.kids
      const was = from.indexOf(id)
      const to = mem.get(d.parentId)!.kids
      // Chrome's index counts the node itself while it is still in the folder.
      const at = d.index === undefined ? undefined : from === to && d.index > was ? d.index - 1 : d.index
      from.splice(was, 1)
      to.splice(at ?? to.length, 0, id)
      n.parent = d.parentId
    },
    update: async (id: string, c: { title?: string }) => {
      if (c.title !== undefined) mem.get(id)!.title = c.title
    },
    remove: async (id: string) => drop(id),
    removeTree: async (id: string) => dropTree(id),
  }

  // A coloured stack holds its colour as a bookmark; emptied by a tidy, it stayed behind as an empty stack.
  const space = put('Tidy')
  const red = put('Red', space)
  put('Stackboard stack colour', red, 'https://getstackboard.com/stack#c=red')
  put('r1', red, 'https://r1.example/')
  const plain = put('Plain', space)
  put('p1', plain, 'https://p1.example/')
  const now = () => tidyInput(mapTree({ id: 'x', title: 'x', children: [sub(space)] }).spaces[0])
  const before = JSON.stringify(shape(space))
  const input = now()
  const rec = await runApply(api as unknown as BookmarksApi, space, markSame([{ name: 'All', links: [0, 1] }], input), input)
  eq('tidy apply: an emptied stack with a colour goes too', shape(space), { Tidy: [{ All: ['r1', 'p1'] }] })
  await runUndo(api as unknown as BookmarksApi, rec)
  eq('tidy undo: the stack is back with its colour in place', JSON.stringify(shape(space)), before)

  // A link lands in the emptied stack between its colour going and the stack going: Apply stops there.
  const input2 = now()
  const before2 = JSON.stringify(shape(space))
  const half: TidyRecord = { spaceId: space, children: [], stacks: [], renamed: [], created: [], removed: [] }
  let landed = ''
  const racing = { ...api, remove: async (id: string) => {
    const marker = mem.get(id)!.url?.includes('/stack#')
    const parent = mem.get(id)!.parent!
    await api.remove(id)
    if (marker && !landed) landed = put('landed', parent, 'https://landed.example/')
  } }
  const failed = await runApply(racing as unknown as BookmarksApi, space, markSame([{ name: 'All', links: [0, 1] }], input2), input2, half).then(() => false, () => true)
  await runUndo(api as unknown as BookmarksApi, half)
  if (landed) await api.remove(landed)
  eq('tidy undo: a stack Apply could not remove gets its colour back', [failed, JSON.stringify(shape(space))], [true, before2])

  // Undo of a copy takes back what the copy wrote. What was added since stays, and so do the folders it sits in.
  const home = put('Home')
  const bar = put('On the bar', home)
  const b1 = put('b1', bar, 'https://b1.example/')
  const read = put('Reading', home)
  const r2 = put('r2', read, 'https://r2.example/')
  const wrote = new Set([home, bar, b1, read, r2])
  put('added later', read, 'https://later.example/')
  const mine = put('My stack', home)
  put('mine', mine, 'https://mine.example/')
  const stayed = await removeWritten(home, wrote, api as unknown as TakeBackApi)
  eq('undo of a copy: what was added since stays', [stayed, shape(home)], [true, { Home: [{ Reading: ['added later'] }, { 'My stack': ['mine'] }] }])
  const away = put('Away')
  const a1 = put('a1', away, 'https://a1.example/')
  const dyed = put('Dyed')
  const news = put('News', dyed)
  put('Stackboard stack colour', news, 'https://getstackboard.com/stack#c=red')
  eq('undo of a copy: a colour given to one of its stacks is nothing to keep', [await removeWritten(dyed, new Set([dyed, news]), api as unknown as TakeBackApi), mem.has(dyed)], [false, false])
  const some = put('Some')
  const kept = put('Kept', some)
  const k1 = put('k1', kept, 'https://k1.example/')
  put('Stackboard stack colour', kept, 'https://getstackboard.com/stack#c=red')
  put('added to it', kept, 'https://later2.example/')
  eq('undo of a copy: a stack that stays keeps its colour', [await removeWritten(some, new Set([some, kept, k1]), api as unknown as TakeBackApi), shape(some)], [true, { Some: [{ Kept: ['Stackboard stack colour', 'added to it'] }] }])
  eq('undo of a copy: untouched, all of it goes', [await removeWritten(away, new Set([away, a1]), api as unknown as TakeBackApi), mem.has(away), mem.has(a1)], [false, false, false])

  // The redraw during a long run of changes, on a made-up clock: drawing the board takes 120 ms.
  const play = async (changes: number[], drawMs: number, end: number, stopAt = Infinity) => {
    let t = 0
    let timers: { at: number; fn: () => void }[] = []
    const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve() }
    const clock = {
      now: () => t,
      set: (fn: () => void, ms: number) => { const x = { at: t + ms, fn }; timers.push(x); return x },
      clear: (x: unknown) => { timers = timers.filter((y) => y !== x) },
    }
    const drawn: number[] = []
    const b = makeBurst(() => { drawn.push(t); return new Promise<void>((done) => clock.set(done, drawMs)) }, clock)
    for (; t <= end; t++) {
      if (t === stopAt) b.stop()
      if (changes.includes(t)) b.changed()
      for (const x of timers.filter((y) => y.at <= t)) { clock.clear(x); x.fn() }
      await flush()
    }
    return drawn
  }
  const every = (ms: number, until: number) => Array.from({ length: Math.floor(until / ms) }, (_, i) => 1 + i * ms)
  eq('redraw: one change shows at once', await play([5], 120, 1000), [5])
  eq('redraw: two apart each show at once', await play([5, 700], 120, 1500), [5, 700])
  const short = await play(every(10, 1500), 120, 3000)
  eq('redraw: a run of 150 moves draws when it starts and when it is over', short, [1, 1491 + BURST_MS])
  const long = await play(every(10, 7000), 120, 9000)
  eq('redraw: a long run shows how far it is every two seconds or so', [long.length, long.slice(1, -1).every((x, i) => x - long[i] >= BURST_MAX_MS && x - long[i] < BURST_MAX_MS + 200), long.at(-1)], [5, true, 6991 + BURST_MS])
  eq('redraw: nothing after the page lets go', await play([5, 200], 120, 1000, 230), [5])

  // Clean-up: three copies, two ticked, and the one being kept is deleted in another tab.
  const copy = (id: string) => ({ id, title: id, url: 'https://same.example/' })
  const group = (...ids: string[]) => [{ url: 'https://same.example/', links: ids.map(copy) }] as unknown as Parameters<typeof keepACopy>[1]
  const ticks = (...ids: string[]) => new Set(ids)
  eq('clean-up: a group never ends up with every copy ticked by itself', [...keepACopy(ticks('b', 'c'), group('b', 'c'), ticks())], ['c'])
  eq('clean-up: a tick the person made stays', [...keepACopy(ticks('b', 'c'), group('b', 'c'), ticks('b'))], ['b', 'c'])
  eq('clean-up: a group with a copy left is left alone', [...keepACopy(ticks('b', 'c'), group('a', 'b', 'c'), ticks())], ['b', 'c'])

  // Flags and keycaps are emoji too: they were left in the space's name as text.
  eq('icons: a flag or a keycap leads a space like any emoji', ['🇸🇬 Singapore', '1️⃣ First', '#️⃣ Tags', '7 Wonders', 'SG Trip'].map((t) => parseSpaceTitle(t)), [
    { emoji: '🇸🇬', name: 'Singapore' },
    { emoji: '1️⃣', name: 'First' },
    { emoji: '#️⃣', name: 'Tags' },
    { ...parseSpaceTitle('7 Wonders'), name: '7 Wonders' },
    { ...parseSpaceTitle('SG Trip'), name: 'SG Trip' },
  ])
}

// ---------- 0.9.16: site icons a few at a time (favicon.ts) ----------
{
  const inTurn = fewAtOnce(3, 40)
  let now = 0
  let most = 0
  const order: number[] = []
  const job = (n: number) => async () => {
    most = Math.max(most, ++now)
    order.push(n)
    await new Promise((r) => setTimeout(r, 1))
    now--
    if (n === 4) throw new Error('no icon')
    return n
  }
  const got = await Promise.allSettled(Array.from({ length: 10 }, (_, n) => inTurn(job(n))))
  eq('icons in turn: three at once at most, in order, and one that fails holds up nothing', [most, order.join(''), got.filter((r) => r.status === 'fulfilled').length], [3, '0123456789', 9])
  for (let i = 0; i < 3; i++) void inTurn(() => new Promise(() => {}))
  eq('icons in turn: three that never answer give their places on', await inTurn(async () => 'through'), 'through')
}

// ---------- 0.9.16: the server's limits (site/api/_lib) ----------
import { PER_CONNECTION, takeCall } from '../site/api/_lib/limits.js'
import { checkPro } from '../site/api/_lib/license.js'
{
  const store: number[] = []
  let reads = 0
  const wait = () => new Promise((done) => setTimeout(done, 1))
  const gate = createFreeGate({
    used: async () => { reads++; await wait(); return { runs: store.length, links: store.reduce((a, b) => a + b, 0) } },
    mark: async (_day: string, links: number) => { await wait(); store.push(links) },
  })
  const budget = { runs: 10, links: 3000 }
  const many = await Promise.all(Array.from({ length: 60 }, () => gate('2026-12-23', 100, budget)))
  eq('free tidy: sixty runs sent at once share a budget of ten', [many.filter((x) => x === 'ok').length, store.length], [10, 10])
  await gate('2026-12-23', 100, budget)
  const before = reads
  eq('free tidy: a day found full costs no more reads', [await gate('2026-12-23', 1, budget), reads - before], ['free-cap', 0])
  store.length = 0
  eq('free tidy: the next day starts over, and the links count too', [await gate('2026-12-24', 2000, budget), await gate('2026-12-24', 2000, budget), await gate('2026-12-24', 1000, budget)], ['ok', 'free-cap', 'ok'])
  const broken = createFreeGate({ used: async () => ({ runs: 0, links: 0 }), mark: async () => { throw new Error('store down') } })
  eq('free tidy: a run that cannot be counted does not start', await broken('2026-12-24', 1, budget).then(() => 'ran', (e: Error) => e.message), 'store down')

  const from = (ip: string) => ({ headers: { 'x-forwarded-for': `${ip}, 10.0.0.1` } })
  const t0 = Date.UTC(2026, 11, 23, 12)
  const calls = (ip: string, n: number, t = t0) => Array.from({ length: n }, () => takeCall(from(ip), 'bye', PER_CONNECTION, t)).filter(Boolean).length
  eq('limits: a connection gets its calls for the day, each connection its own, and a new day starts over', [calls('203.0.113.5', 50), calls('203.0.113.6', 3), calls('2001:db8:1:2::1', 15) + calls('2001:db8:1:2::2', 15), calls('203.0.113.5', 1, t0 + 86400000)], [PER_CONNECTION, 3, PER_CONNECTION, 1])

  const realFetch = globalThis.fetch
  const answers: unknown[] = []
  for (const status of [429, 408, 425, 500, 404]) {
    globalThis.fetch = (async () => new Response('{}', { status })) as typeof fetch
    answers.push(await checkPro({ key: `STACKBOARD-${status}`, activationId: 'a' }))
  }
  globalThis.fetch = realFetch
  eq("license: when Polar is busy the key isn't called bad", answers, [null, null, null, null, false])
}

raceTests(eq)

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS')
process.exit(fails ? 1 : 0)
