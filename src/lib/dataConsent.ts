import { IS_FIREFOX } from './platform'

// Firefox's built-in data collection consent (Firefox 140+, Firefox port). The Firefox manifest
// declares that Stackboard collects nothing by default and lists, as optional, the data a few
// features send off the computer (manifest.firefox.ts). Before one of those sends anything, the
// person's OK has to be on record with Firefox: askConsent shows Firefox's own prompt, hasConsent
// checks without asking. Chrome has no such system: both answer yes at once and ask nothing.
//
// Firefox only shows its prompt from inside a click: permissions.request must be called before the
// handler awaits anything ("may only be called from a user input handler"). So askConsent is called
// first thing in a click, and its promise awaited later.

/** The optional data types in manifest.firefox.ts (Firefox's names). */
export type DataUse = 'authenticationInfo' | 'bookmarksInfo' | 'technicalAndInteraction'

/** The license key goes to Polar (and, with Tidy, to getstackboard.com, which checks it). */
export const KEY_CHECK: DataUse[] = ['authenticationInfo']
/** Paid Tidy: a space's name, titles and links, and the key. */
export const TIDY_PAID: DataUse[] = ['bookmarksInfo', 'authenticationInfo']
/** The free tidy: a space's name, titles and links. */
export const TIDY_FREE: DataUse[] = ['bookmarksInfo']
/** "Check links" in clean-up: each site on the board is asked for its home page, so it learns it's bookmarked here. */
export const CHECK_LINKS: DataUse[] = ['bookmarksInfo']
/** The "Didn't get Pro?" answer and the labels on buy links. */
export const FEEDBACK: DataUse[] = ['technicalAndInteraction']

interface PermissionsApi {
  request(p: { data_collection: string[] }): Promise<boolean>
  contains(p: { data_collection: string[] }): Promise<boolean>
}

function api(): PermissionsApi | null {
  if (!IS_FIREFOX) return null
  try {
    const p = (chrome as unknown as { permissions?: Partial<PermissionsApi> }).permissions
    return typeof p?.request === 'function' && typeof p.contains === 'function' ? (p as PermissionsApi) : null
  } catch {
    return null
  }
}

/** Whether the browser asks the person before an add-on sends data (Firefox). */
export function consentApplies(): boolean {
  return IS_FIREFOX
}

/** True when Firefox has the person's OK for all of `uses` (Chrome: always). Never prompts. */
export async function hasConsent(uses: readonly DataUse[]): Promise<boolean> {
  if (!consentApplies()) return true
  const p = api()
  if (!p) return false
  try {
    return await p.contains({ data_collection: [...uses] })
  } catch {
    return false
  }
}

/**
 * Asks Firefox for the person's OK to send `uses`, showing its prompt only for what isn't granted yet;
 * resolves true once everything is granted (Chrome: at once). Call it before the click handler awaits
 * anything, then await the promise.
 */
export function askConsent(uses: readonly DataUse[]): Promise<boolean> {
  if (!consentApplies()) return Promise.resolve(true)
  const p = api()
  if (!p) return Promise.resolve(false)
  try {
    return p.request({ data_collection: [...uses] }).then(
      (ok) => ok === true,
      () => false,
    )
  } catch {
    return Promise.resolve(false)
  }
}

/** What Stackboard says when Firefox's prompt was declined (or never answered). */
export const CONSENT_DECLINED = 'Nothing was sent: Firefox needs your OK first. Try again and choose Allow.'
