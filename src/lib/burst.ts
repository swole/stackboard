// When to draw the board again after bookmark changes (useBookmarkTree). One change, a drop or a rename,
// shows at once. A run of them, a tidy, an undo, an import or a sync, waits until it's over.
// 0.9.16: the wait used to be counted from when the last draw began. Once a board took longer than that
// to draw, every single move of a tidy drew all of it again, and 150 links took half a minute.
// Pure but for the timers it's given, so tests/unit.test.ts plays it on a made-up clock.

/** This long without a change means the run is over. */
export const BURST_MS = 80
/** A long run still shows what it has done so far this often. */
export const BURST_MAX_MS = 2000

export interface Clock {
  now(): number
  set(fn: () => void, ms: number): unknown
  clear(timer: unknown): void
}

const REAL: Clock = {
  now: () => Date.now(),
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (t) => clearTimeout(t as ReturnType<typeof setTimeout>),
}

/** `draw` reads the board and resolves once it's on screen. Call `changed` on every change. */
export function makeBurst(draw: () => Promise<unknown>, clock: Clock = REAL): { changed: () => void; stop: () => void } {
  let drawing = false
  let missed = false
  let stopped = false
  let quietSince = -Infinity
  let waitingSince: number | null = null
  let timer: unknown = null

  const go = async () => {
    clock.clear(timer)
    timer = null
    waitingSince = null
    drawing = true
    await draw().catch(() => {})
    drawing = false
    quietSince = clock.now()
    if (missed) {
      missed = false
      wait()
    }
  }
  const wait = () => {
    if (stopped) return
    waitingSince ??= clock.now()
    clock.clear(timer)
    timer = clock.set(() => void go(), Math.max(0, Math.min(BURST_MS, waitingSince + BURST_MAX_MS - clock.now())))
  }

  return {
    changed: () => {
      const quiet = clock.now() - quietSince
      quietSince = clock.now()
      if (drawing) missed = true
      else if (quiet > BURST_MS && waitingSince === null) void go()
      else wait()
    },
    stop: () => {
      stopped = true
      clock.clear(timer)
    },
  }
}

/** Resolves once the browser has drawn what React just changed; at once in a hidden tab, which draws nothing. */
export function afterPaint(): Promise<void> {
  if (document.hidden) return Promise.resolve()
  return new Promise((resolve) => {
    setTimeout(resolve, 250) // a covered window may never draw
    requestAnimationFrame(() => setTimeout(resolve, 0))
  })
}
