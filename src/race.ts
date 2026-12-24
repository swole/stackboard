import './race.css'
import { faviconUrl } from './lib/favicon'
import { RACE_PORT, type RaceSay, type Runner } from './lib/raceTalk'
import { RACE_STACK_TITLE, raceLine, shortName } from './lib/racePlan'

// race.html: the commentary of a tab race (lib/race.ts), told what happens over a port. Closing this
// tab, or the stop button, calls the race off. Opened with no race on (Ctrl+Shift+T after one, a session
// restored after a crash) it says so and stays: closing itself would put it first among the closed tabs
// again, and Ctrl+Shift+T would never get past it.

const byId = (id: string) => document.getElementById(id)!
const stop = byId('stop') as HTMLButtonElement

function chip(tab: Runner | undefined): HTMLElement {
  const el = document.createElement('b')
  const src = tab ? faviconUrl(tab.url) : ''
  if (src) {
    const img = new Image()
    img.src = src
    img.alt = ''
    el.append(img)
  }
  el.append(shortName(tab?.title ?? ''))
  return el
}

const said: Partial<Record<RaceSay['kind'], number>> = {}

function show(m: RaceSay): void {
  const nth = said[m.kind] ?? 0
  said[m.kind] = nth + 1
  const say = byId('say')
  say.replaceChildren(...raceLine(m.kind, nth).map((part) => (part === 'A' ? chip(m.a) : part === 'B' ? chip(m.b) : part)))
  say.classList.remove('in')
  void say.offsetWidth
  say.classList.add('in')
  // Read aloud only what decides something: twenty overtakes in ten seconds would drown a screen reader.
  if (m.kind !== 'pass' && m.kind !== 'lead') byId('aloud').textContent = m.kind === 'over' ? `${say.textContent}. The button lets it live.` : say.textContent
  if (m.kind === 'over') {
    document.body.className = 'over'
    byId('note').textContent = 'last place'
    byId('who').textContent = 'any last words?'
    stop.textContent = 'let it live'
  } else if (m.kind === 'saved' || m.kind === 'past') {
    stop.hidden = true
    byId('note').textContent = m.kind === 'saved' ? 'it is in your Stash space, in' : 'losers are saved in your Stash space, in'
    byId('who').textContent = RACE_STACK_TITLE
  } else if (m.kind === 'kept' || m.kind === 'off') {
    stop.hidden = true
    byId('note').textContent = ''
    byId('who').textContent = 'everyone goes home'
  } else {
    byId('who').textContent = shortName(m.last?.title ?? '')
  }
}

stop.focus()

const port = chrome.runtime.connect({ name: RACE_PORT })
// Hanging up calls it off (lib/race.ts), then the worker closes this page and puts everyone back.
stop.addEventListener('click', () => {
  show({ kind: document.body.className === 'over' ? 'kept' : 'off' })
  port.disconnect()
})
port.onMessage.addListener(show)
port.onDisconnect.addListener(() => {
  void chrome.runtime.lastError
  show({ kind: 'past' })
  void chrome.tabs.getCurrent().then((tab) => (tab?.id === undefined || !tab.pinned ? undefined : chrome.tabs.update(tab.id, { pinned: false })))
})
