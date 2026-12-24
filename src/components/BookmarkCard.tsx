import { useEffect, useRef, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MoreVertical, Pencil, Trash2 } from 'lucide-react'
import type { Bookmark } from '../lib/types'
import { parseBookmarkTitle } from '../lib/icon'
import { displayTitle, splitTitle } from '../lib/title'
import { findOpenTab } from '../lib/openTabs'
import { useNewTab } from '../lib/newTab'
import { openInNewTab, openLink } from '../lib/tabs'
import { needsTabsApi } from '../lib/linkUrl'
import { recordOpen } from '../lib/opens'
import { glow } from '../lib/motion'
import { useStackableStore } from '../store/useStackableStore'
import { BookmarkIcon } from './BookmarkIcon'

const DAY = 24 * 60 * 60 * 1000
const JUST_SAVED = 2 * 60 * 1000

interface Props {
  bookmark: Bookmark
  /** Off in search results, where the card is only a launcher. */
  sortable?: boolean
  /** Marks the search result that Enter opens. */
  top?: boolean
}

export function BookmarkCard({ bookmark, sortable: sortableProp = true, top = false }: Props) {
  // A company link (Teams, 0.8.0) opens like any other and offers nothing that writes.
  const locked = !!bookmark.readOnly
  const sortable = sortableProp && !locked
  const openModal = useStackableStore((s) => s.openModal)
  const removeWithUndo = useStackableStore((s) => s.removeWithUndo)
  const isOpen = useStackableStore((s) => findOpenTab(s.openTabs, bookmark.url) !== null)
  const flashSeq = useStackableStore((s) => (s.flash?.id === bookmark.id ? s.flash.seq : 0))
  const newTab = useNewTab((s) => s.linksInNewTab)
  const [menuOpen, setMenuOpen] = useState(false)
  const nodeRef = useRef<HTMLDivElement | null>(null)

  // `attributes` (role="button", tabIndex=0) are deliberately not spread: the <a> below is
  // the focusable element, and only the pointer sensor drives dragging.
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `bm:${bookmark.id}`,
    data: { type: 'bookmark', bookmark },
    disabled: !sortable,
  })

  const { emoji, text } = parseBookmarkTitle(bookmark.title)
  const shown = displayTitle(text, bookmark.url)
  const [head, tail] = splitTitle(shown)
  const age = bookmark.dateAdded ? Date.now() - bookmark.dateAdded : Infinity
  const isNew = age < DAY && !bookmark.batch

  // Glow after a drop or an undo, and once when a fresh save first shows up.
  useEffect(() => {
    if (flashSeq) glow(nodeRef.current, 120)
  }, [flashSeq])
  useEffect(() => {
    if (age < JUST_SAVED && !bookmark.batch) glow(nodeRef.current, 200)
  }, []) // on mount only

  // Already open somewhere: a plain click switches to that tab. Modified clicks mean
  // "open another copy", so the browser keeps them.
  const onLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    recordOpen(bookmark.url) // every click and Enter opens it somewhere (0.7.1, clean-up's "Unused")
    if (needsTabsApi(bookmark.url)) {
      // chrome://, edge:// or file:// (0.9.16): the browser refuses the link itself.
      e.preventDefault()
      const background = e.metaKey || e.ctrlKey
      if (background || e.shiftKey) void openInNewTab(bookmark.url, e.shiftKey)
      else void openLink(bookmark.url, null, newTab)
      return
    }
    if (!isOpen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    void openLink(bookmark.url, useStackableStore.getState().openTabs, newTab)
  }

  const onLinkAuxClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 1) return
    recordOpen(bookmark.url)
    if (!needsTabsApi(bookmark.url)) return
    e.preventDefault()
    void openInNewTab(bookmark.url)
  }

  const onEdit = () => {
    setMenuOpen(false)
    openModal({
      kind: 'bookmark-edit',
      id: bookmark.id,
      title: bookmark.title,
      url: bookmark.url,
      stackId: bookmark.parentStackId,
    })
  }

  const onDelete = () => {
    setMenuOpen(false)
    void removeWithUndo('bookmark', bookmark.id, shown)
  }

  const tooltip = [
    bookmark.title,
    bookmark.url,
    isOpen ? 'Already open in a tab. Click to switch to it.' : null,
    isNew ? 'Added in the last day.' : null,
  ]
    .filter(Boolean)
    .join('\n')

  const grab = sortable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'

  return (
    <div
      ref={(el) => {
        nodeRef.current = el
        setNodeRef(el)
      }}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...(sortable ? listeners : {})}
      data-card // tile size (Pro looks, 0.7.0) scales cards through this hook in index.css
      data-readonly-card={locked ? '' : undefined}
      data-drop-slot={isDragging ? '' : undefined}
      className={`group/card relative rounded-lg border text-sm text-fg compact:text-[13px] ${grab} ${
        isDragging
          ? 'border-dashed border-accent-line bg-accent-soft/50' // the slot the card will drop into
          : `bg-card hover:border-line hover:bg-hover wallpaper:bg-card/70 wallpaper:hover:bg-hover/90 ${top ? 'border-accent-line' : 'border-transparent'}`
      }`}
    >
      {isNew && !isDragging && (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-accent-mark"
        />
      )}
      {/* A real link, so the browser owns every open gesture: click (this tab), Ctrl/Cmd+click
          (background tab), Ctrl+Shift+click, middle-click, Shift+click (new window), the
          right-click link menu, Enter from the keyboard. draggable={false} keeps the native
          link drag from competing with dnd-kit. The kebab sits outside the link so opening
          the menu never navigates. With Settings > New tab on (0.9.15) the target makes a plain
          click and Enter open a tab in front; the other gestures stay the browser's. */}
      <a
        href={bookmark.url}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener' : undefined}
        draggable={false}
        title={tooltip}
        onClick={onLinkClick}
        onAuxClick={onLinkAuxClick}
        className={`flex items-center gap-2 rounded-lg py-2 pl-2.5 ${locked && !top ? 'pr-2.5' : 'pr-9.5'} ${grab} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus compact:py-1 ${
          isDragging ? 'invisible' : ''
        }`}
      >
        <span className="relative shrink-0">
          <BookmarkIcon emoji={emoji} title={shown} url={bookmark.url} />
          {isOpen && (
            <span
              aria-hidden
              className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-accent ring-2 ring-card"
            />
          )}
        </span>
        {/* Middle truncation: the start gets the ellipsis, the last word or two stay. */}
        <span className="flex min-w-0">
          <span className="truncate">{head}</span>
          {tail && <span className="shrink-0 whitespace-pre">{tail}</span>}
        </span>
        {isOpen && <span className="sr-only"> (open in a tab)</span>}
      </a>
      {top && !isDragging && (
        <kbd
          aria-hidden
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line bg-sunken px-1 font-sans text-[10px] leading-4 text-faint group-hover/card:opacity-0"
        >
          ↵
        </kbd>
      )}
      {!locked && (
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-faint opacity-0 hover:bg-selected hover:text-fg focus-visible:opacity-100 group-hover/card:opacity-100 ${
            isDragging ? 'invisible' : ''
          }`}
          aria-label="Bookmark options"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      )}

      {menuOpen && !locked && (
        <div
          className="absolute right-1 top-9 z-30 w-32 overflow-hidden rounded-md border border-line bg-raised shadow-md compact:top-7"
          onMouseLeave={() => setMenuOpen(false)}
        >
          <button
            onClick={onEdit}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-fg hover:bg-hover"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            onClick={onDelete}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
