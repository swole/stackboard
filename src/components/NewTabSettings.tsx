import { useEffect, useRef, useState } from 'react'
import { saveTitle, useNewTab } from '../lib/newTab'
import { DEFAULT_TITLE, TITLE_MAX } from '../lib/newTabPlan'
import { TextInput } from './modals/Modal'

/** Settings > New tab (0.9.15): board links in a new tab (off by default), and the page's title. */
export function NewTabSettings() {
  const linksInNewTab = useNewTab((s) => s.linksInNewTab)
  const setLinksInNewTab = useNewTab((s) => s.setLinksInNewTab)
  const title = useNewTab((s) => s.title)
  const setTitle = useNewTab((s) => s.setTitle)
  // What's in the field, spaces and all; the saved title is the trimmed one.
  const [draft, setDraft] = useState(title)
  const fieldRef = useRef<HTMLLabelElement | null>(null)

  // Changed on another computer or tab: show it, unless this field is being typed in.
  useEffect(() => {
    if (!fieldRef.current?.contains(document.activeElement)) setDraft(title)
  }, [title])

  return (
    <section data-new-tab-settings>
      <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">New tab</h3>
      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-soft">
        <input
          type="checkbox"
          checked={linksInNewTab}
          onChange={(e) => setLinksInNewTab(e.target.checked)}
          className="h-3.5 w-3.5 accent-accent"
          data-links-new-tab
        />
        Open links in a new tab
      </label>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        A click on a link opens it in a new tab in front, and your board stays open. A link that's already open still switches to its tab.
      </p>
      <label ref={fieldRef} className="mt-3 block text-xs font-medium text-soft">
        <span className="mb-1.5 block">Tab title</span>
        <TextInput
          value={draft}
          maxLength={TITLE_MAX}
          placeholder={DEFAULT_TITLE}
          onChange={(e) => {
            setDraft(e.target.value)
            setTitle(e.target.value)
          }}
          onBlur={() => {
            saveTitle()
            setDraft(useNewTab.getState().title)
          }}
          onKeyDown={(e) => {
            // Enter that accepts a Japanese, Chinese or Korean word belongs to the word.
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur()
          }}
          className="max-w-xs font-normal"
          data-tab-title
        />
      </label>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">What the browser tab says. Leave it empty for {DEFAULT_TITLE}.</p>
    </section>
  )
}
