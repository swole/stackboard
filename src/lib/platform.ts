// Which browser this build runs in, for the few things feature detection can't settle (Firefox port,
// Edge Add-ons listing). The same bundle runs in Chrome (and Brave), Edge and Firefox; everything here
// answers as it always has in Chrome, so Chrome behaves exactly as before.

function extensionBase(): string {
  try {
    return typeof chrome !== 'undefined' && chrome.runtime?.getURL ? chrome.runtime.getURL('') : ''
  } catch {
    return ''
  }
}

/** Firefox serves extension pages from moz-extension:// (Chrome, Edge, Brave: chrome-extension://). */
export const IS_FIREFOX = extensionBase().startsWith('moz-extension://')

/** True for a user agent string from Microsoft Edge on a computer ("Edg/"). */
export function isEdgeUserAgent(ua: string): boolean {
  return /\bEdg\//.test(ua)
}

/** Microsoft Edge, whichever store Stackboard came from (Edge installs from the Chrome Web Store too). */
export const IS_EDGE = !IS_FIREFOX && typeof navigator !== 'undefined' && isEdgeUserAgent(navigator.userAgent ?? '')

/** The browser's name, for copy that names it ("ordinary Firefox bookmarks"). */
export const BROWSER = IS_FIREFOX ? 'Firefox' : IS_EDGE ? 'Edge' : 'Chrome'

/** What the browser calls the links Stackboard is made of ("Edge favorites"). */
export const BOOKMARKS = IS_EDGE ? 'favorites' : 'bookmarks'

/** The browser's own page for them. Firefox has none: its Library is a window. */
export const BOOKMARKS_PAGE = IS_EDGE ? 'edge://favorites' : 'chrome://bookmarks'

/**
 * The browser's own question about a new tab page it didn't have before. Chrome asks "Change back to
 * Google?"; Firefox (160) says "Your new tab has changed." with Keep Changes and Manage New Tabs; Edge
 * asks "Is this the new tab you expected?" with Keep changes. One wrong click undoes the new tab.
 */
export const KEEP_PROMPT = IS_FIREFOX
  ? { lead: 'If Firefox says your new tab has changed, choose', button: 'Keep Changes' }
  : IS_EDGE
    ? { lead: 'If Edge asks whether this is the new tab you expected, choose', button: 'Keep changes' }
    : { lead: 'If Chrome asks whether to keep this page, choose', button: 'Keep it' }

/** The add-on's id in Firefox (browser_specific_settings.gecko.id in manifest.firefox.ts). */
export const GECKO_ID = 'stackboard@getstackboard.com'

/** True for the update address Edge Add-ons writes into an installed extension's manifest. */
export function isEdgeStoreUpdateUrl(updateUrl: unknown): boolean {
  try {
    return typeof updateUrl === 'string' && new URL(updateUrl).hostname === 'edge.microsoft.com'
  } catch {
    return false
  }
}

/** This extension's id on Edge Add-ons, or null when it came from anywhere else. */
const EDGE_STORE_ID: string | null = (() => {
  try {
    return isEdgeStoreUpdateUrl((chrome.runtime.getManifest() as { update_url?: unknown }).update_url) ? chrome.runtime.id : null
  } catch {
    return null
  }
})()

/**
 * The store page. AMO serves an add-on's page by its id as well as its slug, so this works before
 * the listing's slug is known; Edge Add-ons serves its pages by the extension's id there.
 */
export const STORE_PAGE = IS_FIREFOX
  ? `https://addons.mozilla.org/firefox/addon/${GECKO_ID}/`
  : EDGE_STORE_ID
    ? `https://microsoftedge.microsoft.com/addons/detail/${EDGE_STORE_ID}`
    : 'https://chromewebstore.google.com/detail/bgcedhchngcopaefchpkbhioagknnpma'

/** Where a rating goes: Chrome's reviews tab; on AMO and Edge Add-ons the page itself takes ratings. */
export const RATE_PAGE = IS_FIREFOX || EDGE_STORE_ID ? STORE_PAGE : `${STORE_PAGE}/reviews`

/** The store's name, for "Rate on the Chrome Web Store". */
export const STORE_NAME = IS_FIREFOX ? 'Firefox Add-ons' : EDGE_STORE_ID ? 'Edge Add-ons' : 'the Chrome Web Store'

/** The browser's name for the folder Stackboard keeps its board in. */
export const OTHER_BOOKMARKS = IS_FIREFOX ? 'Other Bookmarks' : IS_EDGE ? 'Other favorites' : 'Other bookmarks'

/** "Windows", "macOS", "Linux", "Android" from a user agent string, in userAgentData's words (Firefox has no userAgentData). */
export function systemFromUserAgent(ua: string): string | null {
  if (/Windows/.test(ua)) return 'Windows'
  if (/Android/.test(ua)) return 'Android'
  if (/Macintosh|Mac OS X/.test(ua)) return 'macOS'
  if (/CrOS/.test(ua)) return 'Chrome OS'
  if (/Linux/.test(ua)) return 'Linux'
  return null
}

// ---------- Development builds ----------

/**
 * Firefox: whether this is a temporary add-on (about:debugging, web-ext run, tests), from
 * management.getSelf(), which needs no permission. Unknown (null) until it answers, a few ms after
 * the page loads; until then a build counts as a store build.
 */
let firefoxDevInstall: boolean | null = null
if (IS_FIREFOX) {
  try {
    void chrome.management
      ?.getSelf?.()
      .then((self) => (firefoxDevInstall = self.installType === 'development'))
      .catch(() => {})
  } catch {
    // no management API: a store build
  }
}

/**
 * A build loaded for development or tests rather than installed from a store. Chrome: no update_url in
 * the manifest (the Web Store adds one; unpacked builds have none). Firefox: AMO adds no update_url, so
 * that test would call every Firefox install a test build; management.getSelf() says "development"
 * only for a temporary add-on.
 */
export function isDevBuild(): boolean {
  try {
    const manifest = chrome.runtime.getManifest()
    if ('update_url' in manifest) return false
    return IS_FIREFOX ? firefoxDevInstall === true : true
  } catch {
    return false
  }
}

/** Firefox's answer, for the service worker's test hooks: waits for management.getSelf() once. */
export async function isDevBuildSettled(): Promise<boolean> {
  if (!IS_FIREFOX || firefoxDevInstall !== null) return isDevBuild()
  try {
    firefoxDevInstall = (await chrome.management.getSelf()).installType === 'development'
  } catch {
    firefoxDevInstall = false
  }
  return isDevBuild()
}
