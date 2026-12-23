import { create } from 'zustand'
import { IS_EXTENSION } from './bookmarks'
import { useStackableStore } from '../store/useStackableStore'
import { NEW_TAB_MIRROR, cleanTitle, copyOf, linksOn, pageTitle, settingsFromCopy, titleFrom, type NewTabSettings } from './newTabPlan'

// Settings > New tab on this page (0.9.15). Both sync, so they follow the Chrome profile. A copy in
// localStorage gives the first frame its title (public/theme-boot.js) and the first click its answer,
// since chrome.storage is async. Outside the extension (vite preview) they live in memory only.

const LINKS = 'linksNewTab' // sync: { on: true }
const TITLE = 'tabTitle' // sync: { text }
const TITLE_SAVE_MS = 400

interface NewTabStore extends NewTabSettings {
  setLinksInNewTab: (on: boolean) => void
  /** Shows the title at once and saves it a moment after the last keystroke (saveTitle); empty removes it. */
  setTitle: (text: string) => void
}

function readCopy(): string | null {
  try {
    return localStorage.getItem(NEW_TAB_MIRROR)
  } catch {
    return null
  }
}

let titleTimer: ReturnType<typeof setTimeout> | undefined

export const useNewTab = create<NewTabStore>((set) => ({
  ...settingsFromCopy(readCopy()),
  setLinksInNewTab: (on) => {
    set({ linksInNewTab: on })
    show()
    save(LINKS, on ? { on: true } : null)
  },
  setTitle: (text) => {
    set({ title: cleanTitle(text) })
    show()
    clearTimeout(titleTimer)
    titleTimer = setTimeout(saveTitle, TITLE_SAVE_MS)
  },
}))

/** Saves a title still waiting for its moment: on blur, Enter, and when the page goes away. */
export function saveTitle(): void {
  if (titleTimer === undefined) return
  clearTimeout(titleTimer)
  titleTimer = undefined
  const { title } = useNewTab.getState()
  save(TITLE, title ? { text: title } : null)
}

/** Writes one setting (null removes it). If sync refuses it, the page goes back to what is saved and says so. */
function save(key: string, value: object | null): void {
  if (!IS_EXTENSION) return
  const write = value ? chrome.storage.sync.set({ [key]: value }) : chrome.storage.sync.remove(key)
  write.catch((err) => {
    useStackableStore.getState().reportError('save this setting', err)
    return load()
  }).catch(() => {}) // sync can't be read either: the copy from this computer stands
}

/** Takes both settings from sync; a title still being typed here wins. */
async function load(): Promise<void> {
  const got = await chrome.storage.sync.get([LINKS, TITLE])
  useNewTab.setState({ linksInNewTab: linksOn(got[LINKS]) })
  if (titleTimer === undefined) useNewTab.setState({ title: titleFrom(got[TITLE]) })
  show()
}

/** Puts the title on the page and both settings in the localStorage copy. */
function show(): void {
  const s = useNewTab.getState()
  const title = pageTitle(s.title)
  if (document.title !== title) document.title = title
  try {
    const copy = copyOf(s)
    if (copy) localStorage.setItem(NEW_TAB_MIRROR, copy)
    else localStorage.removeItem(NEW_TAB_MIRROR)
  } catch {
    // storage blocked: the next tab starts from the defaults, then catches up
  }
}

let started = false

/** Call once per new tab. */
export function initNewTab(): void {
  if (started) return
  started = true
  show()
  if (!IS_EXTENSION) return
  window.addEventListener('pagehide', saveTitle)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !(LINKS in changes || TITLE in changes)) return
    if (LINKS in changes) useNewTab.setState({ linksInNewTab: linksOn(changes[LINKS].newValue) })
    // A title still being typed here wins over the echo of its own earlier save.
    if (TITLE in changes && titleTimer === undefined) useNewTab.setState({ title: titleFrom(changes[TITLE].newValue) })
    show()
  })
  void load().catch(() => {}) // the copy from this computer stands
}
