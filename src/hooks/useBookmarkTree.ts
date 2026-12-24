import { useEffect } from 'react'
import { useStackableStore } from '../store/useStackableStore'
import { watchCompany } from '../lib/company'
import { afterPaint, makeBurst } from '../lib/burst'

/**
 * Mount once at the app root. Loads the tree, then subscribes to bookmark events
 * and refreshes on any change.
 */
export function useBookmarkTree(): void {
  const refresh = useStackableStore((s) => s.refresh)

  useEffect(() => {
    refresh()

    if (typeof chrome === 'undefined' || !chrome.bookmarks) return

    // A single change (a drop, a rename) refreshes at once so the UI never lags. A burst
    // (undoing a 40-link stack, an import) collapses into one trailing refresh.
    const burst = makeBurst(() => refresh().then(afterPaint))
    const handler = burst.changed

    chrome.bookmarks.onCreated.addListener(handler)
    chrome.bookmarks.onRemoved.addListener(handler)
    chrome.bookmarks.onChanged.addListener(handler)
    chrome.bookmarks.onMoved.addListener(handler)
    // Firefox has no onChildrenReordered (it reports each move instead).
    chrome.bookmarks.onChildrenReordered?.addListener(handler)
    // Teams (0.8.0): a new company policy shows up without a reload.
    const unwatchCompany = watchCompany(handler)

    return () => {
      burst.stop()
      unwatchCompany()
      chrome.bookmarks.onCreated.removeListener(handler)
      chrome.bookmarks.onRemoved.removeListener(handler)
      chrome.bookmarks.onChanged.removeListener(handler)
      chrome.bookmarks.onMoved.removeListener(handler)
      chrome.bookmarks.onChildrenReordered?.removeListener(handler)
    }
  }, [refresh])
}
