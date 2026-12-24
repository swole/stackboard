/**
 * Runs something that moves many bookmarks one by one, with the browser asking first if the person
 * closes the tab or leaves the page meanwhile (0.9.16): stopped half way there's no Undo left to press.
 */
export async function holdTab<T>(work: () => Promise<T>): Promise<T> {
  const ask = (e: BeforeUnloadEvent) => e.preventDefault()
  window.addEventListener('beforeunload', ask)
  try {
    return await work()
  } finally {
    window.removeEventListener('beforeunload', ask)
  }
}
