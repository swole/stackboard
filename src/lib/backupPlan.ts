import { shortDay } from './snapshotPlan'

// Back up to a folder (Pro, 0.9.0): the pure half, unit-tested. Each day's snapshot is also written
// as stackboard-YYYY-MM-DD-<id>.json into a folder the person picked (their Google Drive, OneDrive or
// Dropbox folder), the newest 30 kept. The id is this browser's own (0.9.16), so two computers sharing a
// folder keep a file each. Only files with that exact name, or the older one without an id, are deleted.
// The file system calls are in lib/backupFolder.ts.

export const BACKUP_KEEP = 30

const NAME = /^stackboard-\d{4}-\d{2}-\d{2}(?:-([a-z0-9]{4}))?\.json$/

/** The id kept in storage.local for this browser's backup files, or null when there's none yet. */
export function parseBackupId(raw: unknown): string | null {
  return typeof raw === 'string' && /^[a-z0-9]{4}$/.test(raw) ? raw : null
}

export function backupFileName(day: string, id: string): string {
  return `stackboard-${day}-${id}.json`
}

/** This browser's backup files past the newest `keep`, to delete, the ones from before the id included. Anything else in the folder is never listed. */
export function backupsToPrune(names: string[], id: string, keep = BACKUP_KEEP): string[] {
  // The day sorts as text, so newest first is a reverse sort.
  return names
    .filter((n) => {
      const m = NAME.exec(n)
      return !!m && (m[1] === undefined || m[1] === id)
    })
    .sort()
    .reverse()
    .slice(keep)
}

/** "Last backup: today", "Last backup: 2 Nov", or "No backup yet". */
export function lastBackupText(last: { day: string } | null, today: string): string {
  if (!last) return 'No backup yet'
  return `Last backup: ${last.day === today ? 'today' : shortDay(last.day)}`
}
