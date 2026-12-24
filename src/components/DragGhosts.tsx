import { ListChecks } from 'lucide-react'
import type { TodoItem } from '../lib/todoPlan'
import type { Bookmark, Stack } from '../lib/types'
import { parseBookmarkTitle } from '../lib/icon'
import { displayTitle } from '../lib/title'
import { allLinks } from '../lib/folderPlan'
import { usePro } from '../lib/pro'
import { hasPro } from '../lib/proPlan'
import { useToday } from '../lib/today'
import { BookmarkIcon } from './BookmarkIcon'
import { DueChip } from './DueChip'

// What follows the pointer during a drag. `data-lifted` gives the tilt and shadow; the drop
// animation in App.tsx flattens it again as it settles (see index.css).

export function BookmarkGhost({ bookmark }: { bookmark: Bookmark }) {
  const { emoji, text } = parseBookmarkTitle(bookmark.title)
  const shown = displayTitle(text, bookmark.url)
  return (
    <div
      data-lifted
      className="flex h-full w-full items-center gap-2 rounded-lg border border-accent-line bg-card px-2.5 text-sm text-fg"
    >
      <BookmarkIcon emoji={emoji} title={shown} url={bookmark.url} />
      <span className="truncate">{shown}</span>
    </div>
  )
}

/** Laid out like the row in TodoItems.tsx, its hidden buttons included, so the text wraps the same. */
export function TodoGhost({ item }: { item: TodoItem }) {
  const proOn = usePro((s) => s.ready && hasPro(s.state))
  const today = useToday((s) => s.day)
  return (
    <div
      data-lifted
      className="flex h-full w-full items-start gap-2 rounded-lg bg-card px-2.5 py-2 text-sm text-fg outline-1 -outline-offset-1 outline-accent-line compact:py-1"
    >
      <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-line-strong" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="[overflow-wrap:anywhere]">{item.text}</span>
        {item.d && <DueChip due={item.d} repeat={item.r} today={today} />}
      </span>
      {proOn && <span className="w-3.5 shrink-0" />}
      <span className="w-3.5 shrink-0" />
    </div>
  )
}

export function StackGhost({ stack }: { stack: Stack }) {
  const links = allLinks(stack) // the folders inside it come along (0.8.0)
  const preview = links.slice(0, 4)
  return (
    <div
      data-lifted
      className="flex w-[260px] items-center gap-2 rounded-xl border border-accent-line bg-card px-3 py-2 text-sm"
    >
      <span className="flex-1 truncate font-semibold text-fg">{stack.title}</span>
      {stack.todo && <ListChecks className="h-4 w-4 text-faint" aria-label="To-do list" />}
      <span className="flex -space-x-1">
        {preview.map((b) => {
          const { emoji, text } = parseBookmarkTitle(b.title)
          return (
            <span key={b.id} className="rounded-[5px] bg-card ring-2 ring-card">
              <BookmarkIcon emoji={emoji} title={displayTitle(text, b.url)} url={b.url} />
            </span>
          )
        })}
      </span>
      {!stack.todo && <span className="rounded bg-selected px-1.5 text-xs text-soft">{links.length}</span>}
    </div>
  )
}
