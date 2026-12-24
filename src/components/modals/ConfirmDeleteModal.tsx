import { useState } from 'react'
import { Modal, DangerButton, SecondaryButton } from './Modal'
import { useStackableStore } from '../../store/useStackableStore'
import { allLinks, hiddenLinks, hiddenLists } from '../../lib/folderPlan'

interface Props {
  targetKind: 'space' | 'stack' | 'bookmark'
  id: string
  name: string
  childCount: number
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

export function ConfirmDeleteModal({ targetKind, id, name, childCount }: Props) {
  const close = useStackableStore((s) => s.closeModal)
  const tree = useStackableStore((s) => s.tree)
  const removeWithUndo = useStackableStore((s) => s.removeWithUndo)
  const [submitting, setSubmitting] = useState(false)
  const space = targetKind === 'space' ? tree?.spaces.find((s) => s.id === id) : undefined
  // Saved straight into the space's folder, by the browser's star button say, or a list moved in the
  // bookmark manager: the board shows no trace of them.
  const unseen = space ? hiddenLinks(space) : 0
  const lists = space ? hiddenLists(space) : 0

  const onConfirm = async () => {
    setSubmitting(true)
    let detail: string | undefined
    if (targetKind === 'space') {
      const links = (space?.stacks.reduce((n, st) => n + allLinks(st).length, 0) ?? 0) + unseen // folders inside count (0.8.0)
      detail = [plural(space?.stacks.length ?? childCount, 'stack'), plural(links, 'link'), ...(lists ? [plural(lists, 'to-do list')] : [])].join(', ')
    } else if (targetKind === 'stack') {
      detail = plural(childCount, 'link')
    }
    // Close first so the undo toast is what's left on screen.
    close()
    await removeWithUndo(targetKind, id, name || 'Untitled', detail)
  }

  const noun =
    targetKind === 'space' ? 'space' : targetKind === 'stack' ? 'stack' : 'bookmark'
  const childLabel = targetKind === 'bookmark' ? null
    : targetKind === 'space'
      ? `Stacks and bookmarks inside will be deleted.`
      : childCount === 0
        ? null
        : `${childCount} bookmark${childCount === 1 ? '' : 's'} inside will be deleted.`

  return (
    <Modal
      title={`Delete ${noun}?`}
      onClose={close}
      footer={
        <>
          <SecondaryButton onClick={close}>Cancel</SecondaryButton>
          <DangerButton onClick={onConfirm} disabled={submitting}>
            Delete
          </DangerButton>
        </>
      }
    >
      <p className="text-sm text-fg">
        Delete <span className="font-semibold">{name || 'Untitled'}</span>?
      </p>
      {childLabel && <p className="mt-2 text-xs text-muted">{childLabel}</p>}
      {unseen + lists > 0 && (
        <p data-delete-unseen className="mt-2 text-xs font-medium text-danger">
          That includes {[...(unseen ? [plural(unseen, 'link')] : []), ...(lists ? [plural(lists, 'to-do list')] : [])].join(' and ')} in this
          space's folder that the board doesn't show. To keep {unseen + lists === 1 ? 'it, move it' : 'them, move them'} out of this space in
          your browser's bookmark manager first.
        </p>
      )}
      <p className="mt-2 text-xs text-muted">You can undo this for a few seconds afterwards.</p>
    </Modal>
  )
}
