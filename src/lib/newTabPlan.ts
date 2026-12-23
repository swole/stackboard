// Settings > New tab (0.9.15): whether a board link opens in a new tab, and the page's own title.
// Pure, so tests/unit.test.ts covers it. Storage lives in newTab.ts; public/theme-boot.js reads the
// same localStorage copy (NEW_TAB_MIRROR) to put the title up before the first frame.

/** The page's title when the person set none; keep in step with <title> in newtab.html. */
export const DEFAULT_TITLE = 'Stackboard'
/** Longest title, in characters (code points, so emoji stay whole). A tab shows about 25. */
export const TITLE_MAX = 60
/** localStorage copy of both settings, for the first frame; keep in step with public/theme-boot.js. */
export const NEW_TAB_MIRROR = 'stackable:newTab'

export interface NewTabSettings {
  /** A plain click on a board link opens it in a new tab, in front. */
  linksInNewTab: boolean
  /** The person's title, '' for DEFAULT_TITLE. */
  title: string
}

/** sync `linksNewTab` = { on: true } while switched on. */
export function linksOn(stored: unknown): boolean {
  return (stored as { on?: unknown } | null | undefined)?.on === true
}

/** One line, trimmed, at most TITLE_MAX characters. */
export function cleanTitle(text: string): string {
  return [...text.replace(/\s+/g, ' ').trim()].slice(0, TITLE_MAX).join('').trim()
}

/** sync `tabTitle` = { text }: the title, or '' when there's none. */
export function titleFrom(stored: unknown): string {
  const text = (stored as { text?: unknown } | null | undefined)?.text
  return typeof text === 'string' ? cleanTitle(text) : ''
}

/** What the browser tab says. */
export function pageTitle(title: string): string {
  return title || DEFAULT_TITLE
}

/** The localStorage copy, read back; anything unexpected counts as the default. */
export function settingsFromCopy(raw: string | null): NewTabSettings {
  try {
    const v = JSON.parse(raw ?? 'null') as { links?: unknown; title?: unknown } | null
    return { linksInNewTab: v?.links === true, title: titleFrom({ text: v?.title }) }
  } catch {
    return { linksInNewTab: false, title: '' }
  }
}

/** The localStorage copy to write, or null when both are at their defaults. */
export function copyOf(s: NewTabSettings): string | null {
  return s.linksInNewTab || s.title ? JSON.stringify({ links: s.linksInNewTab, title: s.title }) : null
}
