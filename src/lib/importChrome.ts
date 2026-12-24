import { IS_EXTENSION, createBookmark, createFolder, createSpace, createStack, ensureRoot, rootTitles } from './bookmarks'
import { isStackMarker } from './stackStylePlan'
import { planFolder, type FolderNode, type Plan, type PlannedFolder, type PlannedLink, type PlannedSpace } from './importPlan'

// Chrome's own top-level folders as import sources for the welcome screen and Settings.
// Everything is copied: the originals are never moved or changed.

/** 'arc': a space from an Arc file (0.9.7, lib/arcImport.ts), listed by the same import panel. */
export type SourceKind = 'bar' | 'other' | 'mobile' | 'folder' | 'arc'

export interface ImportSource {
  id: string
  kind: SourceKind
  label: string
  plan: Plan
}

const EMOJI: Record<SourceKind, string> = { bar: '⭐', other: '🗂️', mobile: '📱', folder: '📁', arc: '🌈' }

type ChromeNode = chrome.bookmarks.BookmarkTreeNode & { folderType?: string; syncing?: boolean }

// folderType arrived in Chrome 134; before that the permanent folders had fixed ids. Firefox has no
// folderType and fixed ids of its own: toolbar_____, unfiled_____ (Other Bookmarks), mobile______, and
// menu________ (the Bookmarks Menu, which Chrome lacks: an ordinary folder here).
function kindOf(n: ChromeNode): SourceKind {
  const t = n.folderType
  if (t === 'bookmarks-bar' || (!t && (n.id === '1' || n.id === 'toolbar_____'))) return 'bar'
  if (t === 'other' || (!t && (n.id === '2' || n.id === 'unfiled_____'))) return 'other'
  if (t === 'mobile' || (!t && (n.id === '3' || n.id === 'mobile______'))) return 'mobile'
  return 'folder'
}

const DEMO_SOURCES: ImportSource[] = [
  {
    id: 'demo-bar',
    kind: 'bar',
    label: 'Bookmarks bar',
    plan: planFolder(
      {
        id: 'demo-bar',
        title: 'Bookmarks bar',
        children: [
          { id: 'a', title: 'Gmail', url: 'https://mail.google.com/' },
          { id: 'b', title: 'Calendar', url: 'https://calendar.google.com/' },
          {
            id: 'c',
            title: 'Work',
            children: [
              { id: 'd', title: 'Jira', url: 'https://www.atlassian.com/software/jira' },
              { id: 'e', title: 'Figma', url: 'https://www.figma.com/' },
              { id: 'f', title: 'Clients', children: [{ id: 'g', title: 'Acme', url: 'https://example.com/acme' }] },
            ],
          },
        ],
      },
      { name: 'Bookmarks bar', emoji: EMOJI.bar, looseTitle: 'On the bar' },
    ),
  },
]

/** Top-level Chrome folders that hold at least one link, each with a preview of its space. */
export async function listSources(): Promise<ImportSource[]> {
  if (!IS_EXTENSION) return DEMO_SOURCES
  const rootId = await ensureRoot()
  const [tree] = (await chrome.bookmarks.getTree()) as ChromeNode[]
  const top = (tree.children ?? []) as ChromeNode[]

  // Never copy Stackboard into itself: skip our root and any stray Stackboard/Stackable folder.
  const exclude = new Set<string>([rootId])
  for (const folder of top) {
    for (const child of folder.children ?? []) {
      if (!child.url && rootTitles.includes(child.title)) exclude.add(child.id)
    }
  }

  const sources = top.map((n) => {
    const kind = kindOf(n)
    const label = n.title || 'Bookmarks'
    const plan = planFolder(n as FolderNode, {
      name: label,
      emoji: EMOJI[kind],
      looseTitle: kind === 'bar' ? (n.id === 'toolbar_____' ? 'On the toolbar' : 'On the bar') : 'Links',
      exclude,
    })
    return { id: n.id, kind, label, plan, syncing: n.syncing }
  })

  // Signed-in Chrome can show two "Bookmarks bar" folders (account and this device).
  const seen = new Map<string, number>()
  for (const s of sources) seen.set(s.label, (seen.get(s.label) ?? 0) + 1)
  for (const s of sources) {
    if ((seen.get(s.label) ?? 0) > 1 && s.syncing === false) s.label = `${s.label} (this device)`
  }

  return sources
    .filter((s) => s.plan.links > 0)
    .map(({ id, kind, label, plan }) => ({ id, kind, label, plan: { ...plan, space: { ...plan.space, name: label } } }))
}

/** What createPlannedSpace wrote: every id it made (removeWritten takes these back), and the links the browser refused. */
export interface Written {
  ids: Set<string>
  refused: number
}

export const nothingWritten = (): Written => ({ ids: new Set(), refused: 0 })

/**
 * Writes a planned space into the Stackboard folder and returns the new space id. A link the browser
 * refuses (an Arc file can hold any text as an address) is counted and passed over; until 0.9.16 it
 * stopped the copy there.
 */
export async function createPlannedSpace(
  space: PlannedSpace,
  onProgress?: (done: number) => void,
  written: Written = nothingWritten(),
): Promise<string> {
  const note = (id: string) => {
    written.ids.add(id)
    return id
  }
  const spaceId = note(await createSpace(space.name, space.emoji))
  let done = 0
  const addLinks = async (parentId: string, links: PlannedLink[]) => {
    for (const link of links) {
      try {
        note(await createBookmark(parentId, link.title, link.url))
      } catch (err) {
        console.warn('Stackboard: skipped a link the browser would not save', link.url.slice(0, 80), err)
        written.refused++
      }
      onProgress?.(++done)
    }
  }
  // Folders inside a stack keep their place in it (0.8.0), after the stack's own links.
  const addFolders = async (parentId: string, folders: PlannedFolder[] = []) => {
    for (const f of folders) {
      const id = note(await createFolder(parentId, f.title))
      await addLinks(id, f.links)
      await addFolders(id, f.folders)
    }
  }
  for (const stack of space.stacks) {
    const stackId = note(await createStack(spaceId, stack.title))
    await addLinks(stackId, stack.links)
    await addFolders(stackId, stack.folders)
  }
  return spaceId
}

/**
 * Takes back what createPlannedSpace wrote and nothing else (0.9.16): a link, stack or list added to the
 * space since stays, with the folders it sits in. Returns true when something stayed.
 */
export async function removeWritten(spaceId: string, ids: ReadonlySet<string>, bookmarks?: TakeBackApi): Promise<boolean> {
  if (!bookmarks && !IS_EXTENSION) return false
  const api = bookmarks ?? (chrome.bookmarks as unknown as TakeBackApi)
  const [root] = await api.getSubTree(spaceId)
  const added = (n: WrittenNode): boolean => (!ids.has(n.id) && !isStackMarker(n.url)) || (n.children ?? []).some(added) // a colour is nothing to keep
  if (!added(root)) {
    await api.removeTree(spaceId)
    return false
  }
  const sweep = async (n: WrittenNode): Promise<void> => {
    if (!added(n)) await (n.url ? api.remove(n.id) : api.removeTree(n.id))
    else if (ids.has(n.id)) for (const c of n.children ?? []) if (!isStackMarker(c.url)) await sweep(c) // what stays keeps its colour
  }
  await sweep(root)
  return true
}

type WrittenNode = { id: string; url?: string; children?: WrittenNode[] }

/** The part of chrome.bookmarks removeWritten uses; tests/unit.test.ts passes one of its own. */
export interface TakeBackApi {
  getSubTree(id: string): Promise<WrittenNode[]>
  remove(id: string): Promise<unknown>
  removeTree(id: string): Promise<unknown>
}
