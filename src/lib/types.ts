import type { StackColor } from './stackStylePlan'

export interface Bookmark {
  id: string
  title: string
  url: string
  /** The folder it sits in: its stack, or a folder inside the stack (0.8.0). */
  parentStackId: string
  /** Its position among every child of that folder, folders included: what chrome.bookmarks.move counts (0.8.0). */
  index?: number
  /** ms since epoch, straight from chrome.bookmarks. Drives the "new" accent. */
  dateAdded?: number
  /** Added together with other links in its stack (an import, a pack, an undo): no accent. */
  batch?: boolean
  /** From the company's Chrome policy (Teams, 0.8.0): opens like any link, never edited or moved. */
  readOnly?: boolean
}

/**
 * A folder inside a stack folder, at any depth (nested folders, 0.8.0): a foldable section in the
 * stack card, its links first, then its own folders.
 */
export interface Folder {
  id: string
  title: string
  /** The stack or folder it sits in. */
  parentId: string
  bookmarks: Bookmark[]
  folders: Folder[]
  /** It's a to-do list moved inside a stack: shown as a folder, and its items go into backups (0.9.16). */
  todoId?: string
  /** More lists in the same folder, past the one above. */
  lists?: string[]
  /** From the company's Chrome policy (Teams, 0.8.0). */
  readOnly?: boolean
}

export interface Stack {
  id: string
  title: string
  parentSpaceId: string
  bookmarks: Bookmark[]
  /** Folders inside the stack folder, in bookmark order, shown after its links (0.8.0). */
  folders?: Folder[]
  /** Set on a to-do stack (0.6.0): `id` keys its items in chrome.storage.sync, `anchorId` is the marker bookmark. */
  todo?: { id: string; anchorId: string }
  /** Its tab-group colour (Pro, 0.9.0), from a marker bookmark in the folder (stackStylePlan.ts); shown only with Pro. */
  color?: StackColor
  /** From the company's Chrome policy (Teams, 0.8.0). */
  readOnly?: boolean
  /** Its position among every child of its space folder, loose links included: what chrome.bookmarks.move counts (0.8.0). */
  index?: number
  /** A to-do stack's own links and folders: the card shows its items alone. */
  hidden?: Hidden
}

/** What a folder holds that the board has no place for (0.9.16): counted before a delete, kept in a backup. */
export interface Hidden {
  bookmarks: Bookmark[]
  folders?: Folder[]
  /** To-do lists no card shows: their marker sits straight in a space or the Stackboard folder, or is a stack's second. */
  lists?: string[]
}

export interface Space {
  id: string
  rawTitle: string
  name: string
  emoji: string
  stacks: Stack[]
  /** A read-only space set by the company's IT admin through Chrome policy (Teams, 0.8.0). */
  company?: boolean
  /** The policy marks it as the place new people start (Teams T7, 0.8.0). */
  onboarding?: boolean
  /** Shows the "Start here" badge: an onboarding space within its first 30 days on this device. */
  startHere?: boolean
  /** Its position among every child of the Stackboard folder, loose links included (0.8.0). */
  index?: number
  /** Links saved straight into the space's folder (the browser's star button, a phone), and lists, in no stack. */
  hidden?: Hidden
}

/** Settings a company's policy can switch off in Settings (Teams T8, 0.8.0). */
export interface CompanyLocks {
  appearance: boolean
  starterPacks: boolean
  importExport: boolean
  /**
   * School mode: no prices, trial or upgrade prompts. A paid key already active on this computer
   * keeps working; without one, Pro stays off (a trial doesn't count here).
   */
  pro: boolean
  /** School mode: no AI tidy or AI pick, and the server is never asked whether they're on. */
  ai: boolean
  /** School mode: the rating card never shows. The Rate it button in Settings stays. */
  rating: boolean
}

/** The company's name for the sidebar header and its accent colour (Teams T8, 0.8.0). */
export interface CompanyBrand {
  name: string | null
  /** '#rrggbb' */
  accent: string | null
}

/** A line IT puts at the top of every new tab (Teams T5, 0.8.0). */
export interface Announcement {
  /** Dismissals are remembered per id; without one in the policy, a hash of the text and link. */
  id: string
  text: string
  url?: string
  dismissible: boolean
}

export interface StackableTree {
  rootId: string
  /** When the Stackboard bookmarks folder was created: the best guess at install age (0.4.1). */
  rootDateAdded?: number
  /** Company spaces come first, then the person's own (Teams, 0.8.0). */
  spaces: Space[]
  /**
   * Every to-do list whose marker sits anywhere under the Stackboard folder, including one moved
   * inside another stack, which the board doesn't show as a list (0.8.0). The orphan sweep keeps these.
   */
  todoIds?: string[]
  /** Links and lists straight in the Stackboard folder, in no space. */
  hidden?: Hidden
  /** Set when Chrome policy configures Stackboard for a company (Teams, 0.8.0). */
  company?: { name: string; announcement: Announcement | null; brand: CompanyBrand | null; lock: CompanyLocks }
}

/** A to-do item in a backup; due day and repeat since 0.7.1. */
export type BackupTodo = { text: string; done: boolean; due?: string; repeat?: string; monthDay?: number }

/** A folder inside a backed-up stack, with the folders inside it (0.8.0). */
export interface BackupFolder {
  name: string
  bookmarks: Array<{ title: string; url: string }>
  folders?: BackupFolder[]
  /** The items of a to-do list moved inside a stack (0.9.16); older versions import it as an empty folder. */
  todo?: BackupTodo[]
}

export interface BookmarkBackup {
  version: 1
  exportedAt: string
  spaces: Array<{
    emoji: string
    name: string
    stacks: Array<{
      name: string
      bookmarks: Array<{ title: string; url: string }>
      /** Folders inside the stack, nested (0.8.0); older versions import only the stack's own links. */
      folders?: BackupFolder[]
      /** A to-do stack's items (0.6.0); older versions import it as an empty stack. 0.7.1 adds an
       *  optional due day ('YYYY-MM-DD') and repeat ('daily', 'weekdays', 'weekly', 'monthly'), which
       *  older versions ignore. */
      todo?: BackupTodo[]
      /** A tab-group colour (0.9.0); older versions ignore it. */
      color?: string
    }>
  }>
}
