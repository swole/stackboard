import type { Bookmark } from './types'
import type { StackColor } from './stackStylePlan'
import { findOpenTab, switchToTab, type OpenTabIndex } from './openTabs'
import { recordOpens } from './opens'
import { needsTabsApi } from './linkUrl'
import { BROWSER, IS_FIREFOX } from './platform'

/**
 * Chrome and Edge open a file for an extension only once the person has allowed it, and a store install
 * starts without (0.9.16). The error (a toast, main.tsx) names the switch.
 */
async function needFileAccess(url: string): Promise<void> {
  if (IS_FIREFOX || !/^file:/i.test(url.trim()) || !chrome.extension?.isAllowedFileSchemeAccess) return
  if (await chrome.extension.isAllowedFileSchemeAccess()) return
  throw new Error(`To open files, turn on "Allow access to file URLs" for Stackboard on ${BROWSER}'s extensions page.`)
}

/** Open a URL in a new tab next to this one, the way Ctrl+click on a link does. */
export async function openInNewTab(url: string, active = false): Promise<void> {
  if (typeof chrome === 'undefined' || !chrome.tabs?.create) {
    window.open(url, '_blank', 'noopener')
    return
  }
  await needFileAccess(url)
  const current = await chrome.tabs.getCurrent()
  await chrome.tabs.create({
    url,
    active,
    index: current ? current.index + 1 : undefined,
    openerTabId: current?.id,
  })
}

/**
 * Plain-click semantics: switch to the tab already showing it, else open it here, or in a new tab in
 * front when the person asked for that (`newTab`, Settings > New tab, 0.9.15).
 */
export async function openLink(url: string, openTabs: OpenTabIndex | null, newTab: boolean): Promise<void> {
  const tab = findOpenTab(openTabs, url)
  if (tab) {
    try {
      await switchToTab(tab, newTab)
      return
    } catch {
      // the tab closed in the meantime: fall through and open it
    }
  }
  if (newTab) return openInNewTab(url, true)
  if (needsTabsApi(url) && typeof chrome !== 'undefined' && chrome.tabs?.update) {
    await needFileAccess(url)
    await chrome.tabs.update({ url }) // this tab: the page itself may not go there (lib/linkUrl.ts)
    return
  }
  window.location.href = url
}

/**
 * Open every bookmark in the list as a new tab.
 * If the tabGroups permission is granted, group them under a single tab group titled `groupTitle`,
 * in the stack's colour when it has one (Pro, 0.9.0). A link the browser won't open from here (a
 * bookmarklet; a file, in Firefox or while file access is off) is passed over, and the error at the
 * end names it (0.9.16: it used to stop there, with the rest of the stack unopened).
 */
export async function openAllInTabs(bookmarks: Bookmark[], groupTitle?: string, color?: StackColor): Promise<void> {
  if (bookmarks.length === 0) return
  recordOpens(bookmarks.map((b) => b.url))

  const created: chrome.tabs.Tab[] = []
  const refused: Bookmark[] = []
  for (const bm of bookmarks) {
    try {
      created.push(await chrome.tabs.create({ url: bm.url, active: false }))
    } catch (err) {
      console.warn("Couldn't open", bm.url.slice(0, 80), err)
      refused.push(bm)
    }
  }

  // Group them if possible.
  if (chrome.tabs.group && groupTitle) {
    try {
      const tabIds = created.map((t) => t.id).filter((id): id is number => typeof id === 'number')
      if (tabIds.length > 0) {
        const groupId = await chrome.tabs.group({ tabIds })
        if (chrome.tabGroups?.update) {
          await chrome.tabGroups.update(groupId, { title: groupTitle, collapsed: false, ...(color ? { color: color as chrome.tabGroups.ColorEnum } : {}) })
        }
      }
    } catch (err) {
      console.warn('Tab grouping failed:', err)
    }
  }

  if (refused.length) {
    const more = refused.length > 1 ? ` and ${refused.length - 1} more` : ''
    throw new Error(`"${refused[0].title}"${more} can't open from a new tab page`)
  }
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** Opens the file dialog and reads the JSON file picked; undefined when the person cancels. */
export function pickJsonFile(): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    // Without it the promise never settled, and Settings kept Export and Import switched off (0.9.16).
    input.oncancel = () => resolve(undefined)
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        reject(new Error('No file selected'))
        return
      }
      try {
        const text = await file.text()
        resolve(JSON.parse(text))
      } catch (err) {
        reject(err)
      }
    }
    input.click()
  })
}
