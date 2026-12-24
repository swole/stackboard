import { IS_FIREFOX } from './platform'

// Addresses that aren't plain web pages (0.9.16): what the bookmark form keeps as typed, and which
// links the page itself may not open.

/** An address with a scheme of its own: chrome://, edge://, brave://, file://, obsidian://... */
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i
/** The ones written without slashes. "localhost:3000" and "example.com:8080" must not match. */
const NO_SLASHES = /^(about|javascript|mailto|tel|sms|data|view-source|magnet):/i

/** What the bookmark form saves: the address as typed, or with https:// in front when it has no scheme. */
export function normalizeLinkUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed || HAS_SCHEME.test(trimmed) || NO_SLASHES.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

/**
 * The browser's own pages and files on this computer. Chrome and Edge refuse a link to one, even on
 * an extension's page ("Not allowed to load local resource"), so a click did nothing; the tabs API
 * may open them. Firefox refuses both ways, so there the link stays a plain link.
 */
const OWN_PAGES = /^(chrome|edge|brave|vivaldi|opera|about|file|view-source):/i

export function needsTabsApi(url: string, firefox = IS_FIREFOX): boolean {
  return !firefox && OWN_PAGES.test(url.trim())
}
