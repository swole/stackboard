import { useEffect, useMemo, useRef, useState } from 'react'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  CalendarCheck,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  Plus,
  Search,
  Settings as SettingsIcon,
  SquareKanban,
  GripVertical,
  MoreVertical,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import type { Space, Stack } from '../lib/types'
import { useStackableStore } from '../store/useStackableStore'
import { useAppearance } from '../store/useAppearance'
import { glow } from '../lib/motion'
import { allLinks, walkFolders } from '../lib/folderPlan'
import { spaceIndexForKey, typingInField } from '../lib/shortcuts'
import { focusBoardSearch, onSearchKeyDown } from './searchKeys'
import { usePro } from '../lib/pro'
import { hasPro } from '../lib/proPlan'
import { refreshTidyReady } from '../lib/tidy'
import { useTidyAccess } from './TidyButton'
import { useAllTodos } from '../lib/allTodos'
import { countDue } from '../lib/duePlan'
import { useToday } from '../lib/today'
import { BROWSER } from '../lib/platform'

/** Open to-dos due today or earlier, on every list App is following (Pro only). */
function useDueCount(): number {
  const lists = useAllTodos((s) => s.lists)
  const today = useToday((s) => s.day)
  return useMemo(() => countDue(Object.values(lists), today), [lists, today])
}

interface SortableSpaceProps {
  space: Space
  active: boolean
  onClick: () => void
  /** The selected space's row, while its stack list shows under it: the chevron that folds it (0.9.7, U6). */
  fold?: StackListFold
}

interface StackListFold {
  folded: boolean
  onToggle: () => void
}

/** Folds the stack jump links under the selected space, or brings them back (0.9.7, U6). */
function FoldButton({ fold }: { fold: StackListFold }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        fold.onToggle()
      }}
      data-stack-list-toggle
      aria-expanded={!fold.folded}
      aria-label={fold.folded ? "Show this space's stack list" : "Fold this space's stack list"}
      title={fold.folded ? 'Show the stack list' : 'Fold the stack list'}
      className="shrink-0 rounded p-0.5 text-faint hover:bg-hover hover:text-fg"
    >
      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${fold.folded ? '-rotate-90' : ''}`} />
    </button>
  )
}

function SortableSpaceRow({ space, active, onClick, fold }: SortableSpaceProps) {
  const openModal = useStackableStore((s) => s.openModal)
  // A stack dropped onto this row glows it, so the move has somewhere visible to go.
  const flashSeq = useStackableStore((s) => (s.flash?.id === space.id ? s.flash.seq : 0))
  const [menuOpen, setMenuOpen] = useState(false)
  const rowRef = useRef<HTMLDivElement | null>(null)
  // AI tidy: a space menu is one of the two places that ask whether Tidy is on (at most once a day),
  // for a paid key and, since 0.9.5, for the free tidy until it's used.
  const canTidy = useTidyAccess() !== null
  useEffect(() => {
    if (menuOpen) refreshTidyReady(canTidy)
  }, [menuOpen, canTidy])

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
    active: dragActive,
  } = useSortable({
    id: `sp:${space.id}`,
    data: { type: 'space', space },
  })

  useEffect(() => {
    if (flashSeq) glow(rowRef.current, 80)
  }, [flashSeq])

  // A stack is being dragged over this space row — show it as a drop target.
  const stackIncoming = isOver && String(dragActive?.id ?? '').startsWith('st:')

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  }

  const openEditEmoji = (e: React.MouseEvent) => {
    e.stopPropagation()
    openModal({
      kind: 'space-edit',
      id: space.id,
      name: space.name,
      emoji: space.emoji,
      focusField: 'emoji',
    })
  }

  const openEditName = (e: React.MouseEvent) => {
    e.stopPropagation()
    openModal({
      kind: 'space-edit',
      id: space.id,
      name: space.name,
      emoji: space.emoji,
      focusField: 'name',
    })
  }

  const openEdit = () => {
    setMenuOpen(false)
    openModal({
      kind: 'space-edit',
      id: space.id,
      name: space.name,
      emoji: space.emoji,
    })
  }

  const openDelete = () => {
    setMenuOpen(false)
    openModal({
      kind: 'confirm-delete',
      targetKind: 'space',
      id: space.id,
      name: space.name,
      childCount: space.stacks.length,
    })
  }

  return (
    <div
      ref={(el) => {
        rowRef.current = el
        setNodeRef(el)
      }}
      style={style}
      className={`group flex items-center rounded-md transition-colors ${
        stackIncoming ? 'bg-accent-soft ring-2 ring-accent-line' : ''
      } ${isDragging ? 'opacity-30' : ''}`}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab text-ghost opacity-0 group-hover:opacity-100 hover:text-muted active:cursor-grabbing"
        aria-label="Drag space"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={onClick}
        className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm compact:py-1 ${
          active
            ? 'bg-selected text-strong font-medium'
            : 'text-soft hover:bg-hover hover:text-strong'
        }`}
      >
        <span
          onDoubleClick={openEditEmoji}
          className="text-base leading-none cursor-pointer select-none"
          title="Double-click to change icon"
        >
          {space.emoji}
        </span>
        <span
          onDoubleClick={openEditName}
          className="truncate cursor-text select-none"
          title="Double-click to rename"
        >
          {space.name || 'Untitled'}
        </span>
      </button>
      {fold && <FoldButton fold={fold} />}
      <div className="relative">
        <button
          onClick={(e) => {
            e.stopPropagation()
            setMenuOpen((v) => !v)
          }}
          className="rounded p-0.5 text-faint opacity-0 group-hover:opacity-100 hover:bg-hover hover:text-fg"
          aria-label="Space options"
        >
          <MoreVertical className="h-3.5 w-3.5" />
        </button>
        {menuOpen && (
          <div
            className="absolute right-0 top-6 z-30 w-32 overflow-hidden rounded-md border border-line bg-raised shadow-md"
            onMouseLeave={() => setMenuOpen(false)}
          >
            <button
              onClick={openEdit}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-fg hover:bg-hover"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              onClick={openDelete}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-danger hover:bg-danger-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * A space from the company's Chrome policy (Teams, 0.8.0): selectable like any space, never
 * dragged, renamed or deleted. The spacer keeps it in line with the drag handles below.
 */
function CompanySpaceRow({ space, active, onClick, fold }: SortableSpaceProps) {
  return (
    <div className="flex items-center rounded-md" data-company-space={space.name}>
      <span aria-hidden className="w-3.5 shrink-0" />
      <button
        onClick={onClick}
        title="From your company: your IT team sets this space, so it can't be changed here"
        className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm compact:py-1 ${
          active ? 'bg-selected text-strong font-medium' : 'text-soft hover:bg-hover hover:text-strong'
        }`}
      >
        <span className="text-base leading-none select-none">{space.emoji}</span>
        <span className="truncate select-none">{space.name}</span>
        {space.startHere && (
          <span
            data-start-here
            className="shrink-0 rounded-full bg-accent-soft px-1.5 text-[10px] font-semibold leading-4 text-accent-text"
          >
            Start here
          </span>
        )}
        <Lock aria-label="Read-only" className="ml-auto h-3 w-3 shrink-0 text-faint" />
      </button>
      {fold && <FoldButton fold={fold} />}
    </div>
  )
}

/** The selected space's stacks, as jump links under its row. */
function StackJumpList({ spaceId, stacks }: { spaceId: string; stacks: Stack[] }) {
  const revealStack = useStackableStore((s) => s.revealStack)
  return (
    <div className="ml-7 mt-0.5 flex flex-col gap-0.5">
      {stacks.map((st) => (
        <a
          key={st.id}
          href={`#stack-${st.id}`}
          onClick={(e) => {
            e.preventDefault()
            revealStack(spaceId, st.id)
          }}
          className="truncate rounded px-2 py-1 text-xs text-muted hover:bg-hover hover:text-fg compact:py-0.5"
        >
          {st.title}
        </a>
      ))}
    </div>
  )
}

export function Sidebar() {
  const tree = useStackableStore((s) => s.tree)
  const selectedId = useStackableStore((s) => s.selectedSpaceId)
  const selectSpace = useStackableStore((s) => s.selectSpace)
  const search = useStackableStore((s) => s.search)
  const setSearch = useStackableStore((s) => s.setSearch)
  const openModal = useStackableStore((s) => s.openModal)
  const collapsed = useStackableStore((s) => s.sidebarCollapsed)
  const toggle = useStackableStore((s) => s.toggleSidebar)
  const stackListFolded = useStackableStore((s) => s.stackListFolded)
  const toggleStackList = useStackableStore((s) => s.toggleStackList)
  // 0.9.7: the board's search bar (Settings > Appearance) takes the sidebar box's place while it shows.
  const boardSearch = useAppearance((s) => s.appearance.searchBar)
  const todayView = useStackableStore((s) => s.todayView)
  const showToday = useStackableStore((s) => s.showToday)
  // Today (Pro, 0.7.1) sits above the spaces while Pro or the trial is on.
  const proOn = usePro((s) => s.ready && hasPro(s.state))
  // A paid key (not the trial) puts a small crown beside the name.
  const paid = usePro((s) => s.ready && s.state.kind === 'pro')
  const dueCount = useDueCount()
  const onToday = proOn && todayView
  const searchRef = useRef<HTMLInputElement | null>(null)
  const [focusSearch, setFocusSearch] = useState(false)

  // Teams (0.8.0): company spaces come first in the tree (and for keys 1-9), in their own group.
  const spaces = tree?.spaces ?? []
  const companySpaces = spaces.filter((s) => s.company)
  const ownSpaces = spaces.filter((s) => !s.company)
  const activeSpace = spaces.find((s) => s.id === selectedId) ?? null

  const filteredStacks = useMemo(() => {
    if (!activeSpace) return []
    if (!search.trim()) return activeSpace.stacks
    const q = search.trim().toLowerCase()
    // A stack also stays listed for a match in a folder inside it (0.8.0).
    return activeSpace.stacks.filter(
      (st) =>
        st.title.toLowerCase().includes(q) ||
        walkFolders(st).some((f) => f.title.toLowerCase().includes(q)) ||
        allLinks(st).some(
          (b) => b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q),
        ),
    )
  }, [activeSpace, search])

  // "/" from anywhere on the page jumps to search (expanding the sidebar if needed); 1-9 jump
  // to that space (0.5.0). Neither fires while typing in a field or with a dialog open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typingInField()) return
      if (e.key === '/') {
        e.preventDefault()
        // 0.9.7: the board's search bar, when it shows, is the box "/" goes to.
        if (focusBoardSearch()) return
        if (collapsed) toggle()
        setFocusSearch(true)
        return
      }
      const index = spaceIndexForKey(e.key)
      if (index === null) return
      const state = useStackableStore.getState()
      const target = state.tree?.spaces[index]
      if (!target || state.modal.kind !== 'none') return
      e.preventDefault()
      state.setSearch('')
      state.selectSpace(target.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [collapsed, toggle])

  useEffect(() => {
    if (!focusSearch || !searchRef.current) return
    searchRef.current.focus()
    setFocusSearch(false)
  })

  const goToSpace = (id: string) => {
    setSearch('')
    selectSpace(id)
  }

  // 0.9.7 (U6): the selected space's row folds its stack list away, remembered on this device. The
  // chevron shows only while there is a list to fold.
  const stackList = (id: string) => id === selectedId && !onToday && filteredStacks.length > 0
  const foldFor = (id: string): StackListFold | undefined =>
    stackList(id) ? { folded: stackListFolded, onToggle: toggleStackList } : undefined

  if (collapsed) {
    return (
      <aside className="flex w-12 shrink-0 flex-col items-center gap-3 border-r border-line bg-panel py-3 wallpaper:bg-panel/80 wallpaper:backdrop-blur-xl">
        <button
          onClick={toggle}
          className="rounded p-1 text-faint hover:bg-hover hover:text-fg"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <div className="mt-2 flex flex-col gap-1.5">
          {proOn && (
            <button
              onClick={showToday}
              title={dueCount ? `Today (${dueCount} due)` : 'Today'}
              aria-label="Today"
              data-today-entry
              className={`relative flex h-8 w-8 items-center justify-center rounded-md text-soft ${
                onToday ? 'bg-selected text-strong' : 'hover:bg-hover hover:text-strong'
              }`}
            >
              <CalendarCheck className="h-4 w-4" />
              {dueCount > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-accent" />}
            </button>
          )}
          {spaces.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goToSpace(s.id)}
              title={i < 9 ? `${s.name} (${i + 1})` : s.name}
              className={`flex h-8 w-8 items-center justify-center rounded-md text-base ${
                s.id === selectedId && !onToday ? 'bg-selected' : 'hover:bg-hover'
              } ${s.company && !spaces[i + 1]?.company && i < spaces.length - 1 ? 'mb-1.5' : ''}`}
            >
              {s.emoji}
            </button>
          ))}
        </div>
      </aside>
    )
  }

  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-r border-line bg-panel wallpaper:bg-panel/80 wallpaper:backdrop-blur-xl">
      <div className="flex items-center justify-between px-3 py-3">
        <div
          className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-strong"
          data-brand={tree?.company?.brand?.name ? '' : undefined}
          title={tree?.company?.brand?.name ? `Stackboard, set up by ${tree.company.brand.name}` : undefined}
        >
          <SquareKanban className="h-4 w-4 shrink-0 text-accent" />
          <span className="truncate">{tree?.company?.brand?.name ?? 'Stackboard'}</span>
          {paid && (
            <button
              type="button"
              onClick={() => openModal({ kind: 'settings' })}
              className="shrink-0 rounded p-0.5 text-accent-text hover:bg-hover"
              title="Stackboard Pro"
              aria-label="Stackboard Pro: open Settings"
              data-pro-crown
            >
              <Crown className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          onClick={toggle}
          className="rounded p-1 text-faint hover:bg-hover hover:text-fg"
          aria-label="Collapse sidebar"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* 0.9.7: one search box. While the board's search bar shows, it is the box ("/" and the free
          Ctrl+K go there), so the sidebar's steps aside. */}
      {!boardSearch && (
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={onSearchKeyDown}
            placeholder="Search all spaces"
            aria-label="Search all spaces"
            className="peer w-full rounded-md border border-line bg-sunken py-1.5 pl-7 pr-7 text-sm text-fg placeholder:text-faint focus:border-focus focus:bg-card focus:outline-none"
          />
          {search ? (
            <button
              onClick={() => {
                setSearch('')
                searchRef.current?.focus()
              }}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-faint hover:bg-selected hover:text-fg"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-line bg-card px-1 font-sans text-[10px] leading-4 text-faint peer-focus:hidden">
              /
            </kbd>
          )}
        </div>
      </div>
      )}

      <div className="px-3 pb-2">
        <button
          onClick={() => openModal({ kind: 'settings' })}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-soft hover:bg-hover hover:text-strong compact:py-1"
        >
          <SettingsIcon className="h-3.5 w-3.5" />
          Settings
        </button>
        {proOn && (
          <button
            onClick={showToday}
            data-today-entry
            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm compact:py-1 ${
              onToday && !search.trim() ? 'bg-selected font-medium text-strong' : 'text-soft hover:bg-hover hover:text-strong'
            }`}
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span className="flex-1 text-left">Today</span>
            {dueCount > 0 && (
              <span
                data-today-count
                aria-label={`${dueCount} due`}
                className="min-w-5 rounded-full bg-accent px-1.5 text-center text-[11px] font-semibold leading-4 text-on-accent"
              >
                {dueCount}
              </span>
            )}
          </button>
        )}
      </div>

      {companySpaces.length > 0 && (
        <div data-company-group className="mb-2 max-h-[40vh] shrink-0 overflow-y-auto px-2">
          <div
            className="mt-1 flex items-center gap-1.5 px-1 pb-1"
            title={`Set by your company's IT team through ${BROWSER}. These spaces are read-only.`}
          >
            <Building2 className="h-3.5 w-3.5 shrink-0 text-muted" />
            <span className="truncate text-xs font-semibold uppercase tracking-wide text-muted">
              {tree?.company?.name ?? 'Company'}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            {companySpaces.map((s) => (
              <div key={s.id}>
                <CompanySpaceRow
                  space={s}
                  active={s.id === selectedId && !search.trim() && !onToday}
                  onClick={() => goToSpace(s.id)}
                  fold={foldFor(s.id)}
                />
                {stackList(s.id) && !stackListFolded && <StackJumpList spaceId={s.id} stacks={filteredStacks} />}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-1 flex items-center justify-between px-3 pb-1">
        <span
          className="text-xs font-semibold uppercase tracking-wide text-muted"
          title="Press 1-9 to jump to a space"
        >
          Spaces
        </span>
        <button
          onClick={() => openModal({ kind: 'space-add' })}
          className="rounded p-0.5 text-faint hover:bg-hover hover:text-fg"
          aria-label="Add space"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
        <SortableContext
          items={ownSpaces.map((s) => `sp:${s.id}`)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-0.5">
            {ownSpaces.map((s) => (
              <div key={s.id}>
                <SortableSpaceRow
                  space={s}
                  active={s.id === selectedId && !search.trim() && !onToday}
                  onClick={() => goToSpace(s.id)}
                  fold={foldFor(s.id)}
                />
                {stackList(s.id) && !stackListFolded && <StackJumpList spaceId={s.id} stacks={filteredStacks} />}
              </div>
            ))}
            {ownSpaces.length === 0 && (
              <button
                onClick={() => openModal({ kind: 'space-add' })}
                className="rounded-md border border-dashed border-line-strong px-2 py-3 text-xs text-muted hover:border-accent-line hover:bg-accent-soft hover:text-accent-text"
              >
                + Create your first space
              </button>
            )}
          </div>
        </SortableContext>
      </div>
    </aside>
  )
}
