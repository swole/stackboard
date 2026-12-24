import type { StackableTree, BackupTodo, BookmarkBackup } from './types'
import { buildSpaceTitle } from './icon'
import { DEMO_TREE } from './demoTree'
import { TODO_MARKER_TITLE, newTodoId, parseList, todoMarkerUrl } from './todoPlan'
import { dueForBackup, dueFromBackup } from './duePlan'
import { loadList, saveList } from './todos'
import { backupSpaces, isSeparator, mapTree, writeBackupStack, type CreateApi, type LeftOut } from './folderPlan'
import { IS_FIREFOX } from './platform'

const ROOT_TITLE = 'Stackboard'
// The folder was "Stackable" before 0.3.0; ensureRoot renames it in place.
const LEGACY_ROOT_TITLES = ['Stackable']
const LEGACY_OTHER_BOOKMARKS_ID = '2' // "Other bookmarks" before folderType existed (Chrome < 134)
const FIREFOX_OTHER_BOOKMARKS_ID = 'unfiled_____' // Firefox's "Other Bookmarks" (no folderType there)
const ROOT_ID_KEY = 'stackableRootId' // predates the rename; kept so existing caches still hit
// How long a new tab waits for another tab's root lookup before going ahead without the lock.
const LOCK_WAIT_MS = 3000

/** Folder names Stackboard has used for its root; the importer never copies these. */
export const rootTitles: readonly string[] = [ROOT_TITLE, ...LEGACY_ROOT_TITLES]

// True when running inside a Chrome extension. False under `vite preview`, dev server, etc.
// In non-extension contexts we serve DEMO_TREE so the UI can be screenshotted / iterated on.
export const IS_EXTENSION =
  typeof chrome !== 'undefined' &&
  !!(chrome as { bookmarks?: unknown }).bookmarks

type Node = chrome.bookmarks.BookmarkTreeNode & { folderType?: string; syncing?: boolean; type?: string }

function isFolder(n: Node): boolean {
  return !n.url
}

async function getRootIdFromStorage(): Promise<string | null> {
  const r = await chrome.storage.local.get(ROOT_ID_KEY)
  return (r[ROOT_ID_KEY] as string) ?? null
}

async function setRootIdInStorage(id: string): Promise<void> {
  await chrome.storage.local.set({ [ROOT_ID_KEY]: id })
}

async function getNode(id: string): Promise<Node | null> {
  try {
    const [node] = await chrome.bookmarks.get(id)
    return node ?? null
  } catch {
    return null
  }
}

async function childCount(id: string): Promise<number> {
  try {
    return (await chrome.bookmarks.getChildren(id)).length
  } catch {
    return 0
  }
}

// The lock fix, folderType lookup and top-level scan below follow a patch from a Brave user,
// tokyo51 (2026-10-11): a frozen Stackboard tab held the
// root lock forever, so every create waited and the buttons looked dead.

/** The browser's own top-level folders (bar, other, mobile; twice when account storage is on). */
async function topFolders(): Promise<Node[]> {
  const [tree] = (await chrome.bookmarks.getTree()) as Node[]
  return ((tree?.children ?? []) as Node[]).filter((n) => isFolder(n) && n.folderType !== 'managed')
}

/**
 * Where a new root goes: "Other bookmarks", found by folderType (Chrome 134+, Brave) with the id
 * '2' as the old fallback, and Firefox's fixed id "unfiled_____" (Firefox has no folderType; without
 * it the first top folder, the Bookmarks Menu, would win). With two (Chrome account storage) the
 * syncing one wins, so the board travels with the account.
 */
async function otherBookmarksId(): Promise<string> {
  const top = await topFolders()
  const others = top.filter(
    (n) =>
      n.folderType === 'other' ||
      (!n.folderType && (n.id === LEGACY_OTHER_BOOKMARKS_ID || n.id === FIREFOX_OTHER_BOOKMARKS_ID)),
  )
  const pick = others.find((n) => n.syncing) ?? others[0] ?? top.find((n) => !n.unmodifiable)
  if (!pick) throw new Error('No bookmarks folder Stackboard can write to')
  return pick.id
}

// Root folders in any top-level folder: the one holding the most spaces wins, the current
// name breaks ties. Two can exist for a while: a device still on an old version can
// recreate an empty "Stackable" after another device renamed the synced folder.
async function findRootByScan(): Promise<string | null> {
  const top = await topFolders()
  const children = (await Promise.all(top.map((t) => chrome.bookmarks.getChildren(t.id)))).flat()
  const candidates = children.filter(
    (c) => isFolder(c) && (c.title === ROOT_TITLE || LEGACY_ROOT_TITLES.includes(c.title)),
  )
  if (candidates.length === 0) return null
  const sized = await Promise.all(candidates.map(async (c) => ({ c, n: await childCount(c.id) })))
  sized.sort(
    (a, b) => b.n - a.n || Number(b.c.title === ROOT_TITLE) - Number(a.c.title === ROOT_TITLE),
  )
  return sized[0].c.id
}

/**
 * Ensure the Stackboard root folder exists, returning its id.
 * Uses the chrome.storage.local cache, falls back to a scan, creates if missing, and
 * renames a pre-0.3.0 "Stackable" folder in place.
 */
export async function ensureRoot(): Promise<string> {
  const fast = await cachedRoot()
  if (fast) return fast
  // On a fresh profile the install tab and another new tab can load together; without the
  // lock each finds no root and creates its own. Web Locks span every page of the extension.
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined
  if (!locks) return ensureRootNow()
  try {
    return await locks.request('stackboard-root', { signal: AbortSignal.timeout(LOCK_WAIT_MS) }, ensureRootNow)
  } catch (err) {
    if (!isLockTimeout(err)) throw err
    // Another Stackboard tab holds the lock and never lets go (a frozen or hung background
    // tab). Waiting forever made every button silently do nothing; go ahead without it.
    console.warn('Stackboard: root lock busy, continuing without it')
    return ensureRootNow()
  }
}

/** The cached root when it is clearly the right one: no lock needed, so every write stays cheap. */
async function cachedRoot(): Promise<string | null> {
  const cached = await getRootIdFromStorage()
  const node = cached ? await getNode(cached) : null
  if (!node || !isFolder(node) || node.title !== ROOT_TITLE) return null
  return (await childCount(node.id)) > 0 ? node.id : null
}

function isLockTimeout(err: unknown): boolean {
  const name = (err as { name?: string } | null)?.name
  return name === 'TimeoutError' || name === 'AbortError'
}

async function ensureRootNow(): Promise<string> {
  const cached = await getRootIdFromStorage()
  const cachedNode = cached ? await getNode(cached) : null
  let root: Node | null = cachedNode && isFolder(cachedNode) ? cachedNode : null

  // An empty cached root while a fuller one exists means we cached a stray duplicate.
  if (root && (await childCount(root.id)) === 0) {
    const scanned = await findRootByScan()
    if (scanned && scanned !== root.id && (await childCount(scanned)) > 0) root = await getNode(scanned)
  }
  if (!root) {
    const scanned = await findRootByScan()
    root = scanned ? await getNode(scanned) : null
  }
  if (!root) {
    root = await chrome.bookmarks.create({ parentId: await otherBookmarksId(), title: ROOT_TITLE })
  }

  if (root.id !== cached) await setRootIdInStorage(root.id)
  if (LEGACY_ROOT_TITLES.includes(root.title)) {
    await chrome.bookmarks.update(root.id, { title: ROOT_TITLE })
  }
  return root.id
}

/**
 * Build the entire Stackboard tree as a typed object (the mapping is folderPlan.ts's mapTree).
 * Cheap — the subtree is small (hundreds of items, not thousands).
 */
export async function readTree(): Promise<StackableTree> {
  if (!IS_EXTENSION) return DEMO_TREE
  const [root] = await chrome.bookmarks.getSubTree(await ensureRoot())
  return mapTree(root)
}

// ---------- Spaces ----------

export async function createSpace(name: string, emoji: string): Promise<string> {
  if (!IS_EXTENSION) return 'demo-noop'
  const rootId = await ensureRoot()
  const node = await chrome.bookmarks.create({
    parentId: rootId,
    title: buildSpaceTitle(emoji, name),
  })
  return node.id
}

export async function renameSpace(id: string, name: string, emoji: string): Promise<void> {
  if (!IS_EXTENSION) return
  await chrome.bookmarks.update(id, { title: buildSpaceTitle(emoji, name) })
}

export async function deleteSpace(id: string): Promise<void> {
  if (!IS_EXTENSION) return
  await chrome.bookmarks.removeTree(id)
}

/**
 * Moves a node to `index` as Chrome counts it (folderPlan's moveIndex): Chrome takes the node out
 * first, then inserts, so a move down in the same folder passes one more than the place it lands in.
 * Firefox puts the node at the index it's given (checked in Firefox 160: a, b, c with a moved to 2
 * gives b, c, a; Chrome gives b, a, c), so it gets that one back.
 */
async function moveTo(id: string, parentId: string, index?: number): Promise<void> {
  if (index !== undefined && IS_FIREFOX) {
    const node = await getNode(id)
    if (node?.parentId === parentId && typeof node.index === 'number' && node.index < index) index -= 1
  }
  await chrome.bookmarks.move(id, index === undefined ? { parentId } : { parentId, index })
}

export async function moveSpace(id: string, newIndex: number): Promise<void> {
  if (!IS_EXTENSION) return
  const rootId = await ensureRoot()
  await moveTo(id, rootId, newIndex)
}

// ---------- Stacks ----------

export async function createStack(spaceId: string, title: string): Promise<string> {
  if (!IS_EXTENSION) return 'demo-noop'
  const node = await chrome.bookmarks.create({ parentId: spaceId, title })
  return node.id
}

/** A to-do stack (0.6.0): a folder plus the marker bookmark that keys its items. Returns the folder id. */
export async function createTodoStack(spaceId: string, title: string, id = newTodoId()): Promise<string> {
  if (!IS_EXTENSION) return 'demo-noop'
  const node = await chrome.bookmarks.create({ parentId: spaceId, title })
  await chrome.bookmarks.create({ parentId: node.id, title: TODO_MARKER_TITLE, url: todoMarkerUrl(id) })
  return node.id
}

/** A folder inside a stack, or inside another folder (0.8.0). Goes last; the board shows folders after links. */
export async function createFolder(parentId: string, title: string): Promise<string> {
  if (!IS_EXTENSION) return 'demo-noop'
  const node = await chrome.bookmarks.create({ parentId, title })
  return node.id
}

/** Renames a stack, or a folder inside one. */
export async function renameStack(id: string, title: string): Promise<void> {
  if (!IS_EXTENSION) return
  await chrome.bookmarks.update(id, { title })
}

export async function deleteStack(id: string): Promise<void> {
  if (!IS_EXTENSION) return
  await chrome.bookmarks.removeTree(id)
}

/** Moves a stack to a space folder at a folder index (folderPlan's moveIndex); without one it goes last. */
export async function moveStack(
  id: string,
  newSpaceId: string,
  newIndex?: number,
): Promise<void> {
  if (!IS_EXTENSION) return
  await moveTo(id, newSpaceId, newIndex)
}

// ---------- Bookmarks ----------

export async function createBookmark(
  stackId: string,
  title: string,
  url: string,
): Promise<string> {
  if (!IS_EXTENSION) return 'demo-noop'
  const node = await chrome.bookmarks.create({ parentId: stackId, title, url })
  return node.id
}

export async function updateBookmark(
  id: string,
  title: string,
  url: string,
): Promise<void> {
  if (!IS_EXTENSION) return
  await chrome.bookmarks.update(id, { title, url })
}

export async function deleteBookmark(id: string): Promise<void> {
  if (!IS_EXTENSION) return
  await chrome.bookmarks.remove(id)
}

/** Moves a link into a stack or folder at a folder index (folderPlan's moveIndex); without one it goes last. */
export async function moveBookmark(
  id: string,
  newStackId: string,
  newIndex?: number,
): Promise<void> {
  if (!IS_EXTENSION) return
  await moveTo(id, newStackId, newIndex)
}

// ---------- Undo ----------

// Everything needed to recreate a deleted node and its subtree in place. Chrome keeps no
// bookmark trash, so the undo toast holds one of these for a few seconds after a delete.
export interface NodeSnapshot {
  /** The id it had, so what was keyed by it (an open folder, 0.8.0) can follow it to its new id. */
  id?: string
  parentId: string
  index: number
  title: string
  url?: string
  children?: NodeSnapshot[]
  /** Set for Firefox's separators alone, which come back as separators. */
  type?: 'separator'
}

function toSnapshot(n: Node): NodeSnapshot {
  if (isSeparator(n)) return { id: n.id, parentId: n.parentId ?? '', index: n.index ?? 0, title: '', type: 'separator' }
  return {
    id: n.id,
    parentId: n.parentId ?? '',
    index: n.index ?? 0,
    title: n.title,
    url: n.url,
    children: n.url
      ? undefined
      : (n.children ?? [])
          .slice()
          .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
          .map(toSnapshot),
  }
}

export async function snapshotNode(id: string): Promise<NodeSnapshot | null> {
  // Demo mode deletes nothing, so a stub snapshot is enough to exercise the toast.
  if (!IS_EXTENSION) return { parentId: '', index: 0, title: '' }
  const [node] = await chrome.bookmarks.getSubTree(id)
  return node ? toSnapshot(node) : null
}

async function createFromSnapshot(
  s: NodeSnapshot,
  parentId: string,
  index: number | undefined,
  ids?: Map<string, string>,
  made?: { id?: string },
): Promise<string> {
  const node = await chrome.bookmarks.create(
    s.type === 'separator' ? ({ parentId, index, type: 'separator' } as chrome.bookmarks.BookmarkCreateArg) : { parentId, index, title: s.title, url: s.url },
  )
  if (made) made.id = node.id
  if (s.id) ids?.set(s.id, node.id)
  for (const child of s.children ?? []) {
    await createFromSnapshot(child, node.id, undefined, ids)
  }
  return node.id
}

/** Recreates a deleted node and everything in it where it was; all of it or, on an error, none. */
export async function recreateNode(s: NodeSnapshot, ids = new Map<string, string>()): Promise<{ id: string; ids: [string, string][] }> {
  // Siblings may have been deleted since, so clamp the original index.
  const siblings = await chrome.bookmarks.getChildren(s.parentId)
  const made: { id?: string } = {}
  try {
    const id = await createFromSnapshot(s, s.parentId, Math.min(s.index, siblings.length), ids, made)
    return { id, ids: [...ids] }
  } catch (err) {
    if (made.id) await (s.url ? chrome.bookmarks.remove(made.id) : chrome.bookmarks.removeTree(made.id)).catch(() => {})
    throw err
  }
}

/** The message a page's Undo sends the background script (background.ts answers with recreateNode). */
export const UNDO_MESSAGE = 'undo-delete'

/**
 * Undo for a delete. Returns the new id (ids never come back); `ids`, when given, fills with each old id
 * and its new one, folders inside included. 0.9.16: the background script does the writing. A big space
 * takes seconds, and closing the tab meanwhile used to end it there, with the rest gone for good.
 */
export async function restoreSnapshot(s: NodeSnapshot, ids?: Map<string, string>): Promise<string | null> {
  if (!IS_EXTENSION) return null
  let answer: { id?: string; ids?: [string, string][]; error?: string } | undefined
  try {
    answer = await chrome.runtime.sendMessage({ type: UNDO_MESSAGE, snapshot: s })
  } catch (err) {
    // Nobody there to ask, so nothing was started: this page does it.
    if (!/receiving end does not exist/i.test(String(err))) throw err
    answer = await recreateNode(s)
  }
  if (!answer?.id) throw new Error(answer?.error ?? 'No answer from the background script')
  for (const [was, now] of answer.ids ?? []) ids?.set(was, now)
  return answer.id
}

// ---------- Backup ----------

export async function exportBackup(): Promise<BookmarkBackup> {
  const tree = await readTree()
  // Every list under the Stackboard folder, one moved inside a stack included.
  const ids = tree.todoIds ?? tree.spaces.flatMap((s) => s.stacks.flatMap((st) => (st.todo ? [st.todo.id] : [])))
  const items = new Map(
    await Promise.all(ids.map(async (id) => [id, (await loadList(id)).items.map((it) => ({ text: it.text, done: it.done, ...dueForBackup(it) }))] as const)),
  )
  return { version: 1, exportedAt: new Date().toISOString(), spaces: backupSpaces(tree, items) }
}

/**
 * Adds one backed-up space at the end of the board under `title` and returns its id (an import, or a
 * snapshot restore). What the browser won't take, a link or a list that no longer fits in storage.sync,
 * is counted in `left` and the rest goes on (0.9.16: an import stopped there, half written).
 */
export async function addBackupSpace(rootId: string, space: BookmarkBackup['spaces'][number], title: string, left: LeftOut): Promise<string> {
  const node = await chrome.bookmarks.create({ parentId: rootId, title })
  const api = chrome.bookmarks as unknown as CreateApi
  const writeTodo = async (folderId: string, raw: unknown[]) => {
    // A new list id each time, so two copies of one list never share items.
    const id = newTodoId()
    await api.create({ parentId: folderId, title: TODO_MARKER_TITLE, url: todoMarkerUrl(id) })
    const now = Date.now()
    const items = (raw as (Partial<Record<keyof BackupTodo, unknown>> | null)[]).map((it, i) => ({ id: newTodoId(), text: String(it?.text ?? ''), done: it?.done === true, at: now + i, ...dueFromBackup(it) }))
    try {
      await saveList(id, parseList({ items }))
    } catch (err) {
      console.warn('Stackboard: to-do items did not fit', err)
      left.lists++
    }
  }
  const onSkip = (url: string, err: unknown) => {
    console.warn('Stackboard: skipped a link the browser would not save', url.slice(0, 80), err)
    left.links++
  }
  for (const stack of space.stacks ?? []) await writeBackupStack(api, node.id, stack, onSkip, writeTodo)
  return node.id
}

/** Adds everything in a backup to the board; nothing on it changes. Returns what had to be left out. */
export async function importBackup(backup: BookmarkBackup): Promise<LeftOut> {
  const left: LeftOut = { links: 0, lists: 0 }
  if (!IS_EXTENSION) return left
  if (backup.version !== 1) {
    throw new Error(`Unsupported backup version: ${backup.version}`)
  }
  const rootId = await ensureRoot()
  for (const space of backup.spaces) await addBackupSpace(rootId, space, buildSpaceTitle(space.emoji, space.name), left)
  return left
}
