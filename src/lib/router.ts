import { useSyncExternalStore } from 'react'
import { prefersReducedMotion } from './env'
import { sfx } from './sound'
import { getLenis, ScrollTrigger } from './scroll'

/**
 * Tiny hash router. Pages: #/work (default), #/work/<id> (case study), #/about, #/playground, #/contact.
 * Every change runs a wipe: a panel covers the screen, the page swaps underneath, the panel leaves.
 */
export type Page = 'work' | 'case' | 'about' | 'playground' | 'contact'
export interface Route {
  page: Page
  id?: string
}

function parse(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('/')
  if (a === 'work' && b) return { page: 'case', id: decodeURIComponent(b) }
  if (a === 'about' || a === 'playground' || a === 'contact') return { page: a }
  return { page: 'work' }
}

export function href(r: Route) {
  if (r.page === 'case') return `#/work/${encodeURIComponent(r.id ?? '')}`
  return `#/${r.page}`
}

let route: Route = typeof location !== 'undefined' ? parse(location.hash) : { page: 'work' }
let wipe: 'idle' | 'in' | 'hold' | 'out' = 'idle'
/** Where the current wipe is heading, so the panel can name it. */
let pending: Route = route
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Wipe timing from the reference: cover from the bottom, ~2s of black then the name, drop away. */
export const COVER_MS = 550
export const HOLD_MS = 2900
export const LIFT_MS = 800

/** Contact is not a page: #/contact opens the cards over the current page, without a wipe. */
let onContact: (() => void) | null = null
export function setContactHandler(fn: (() => void) | null) {
  onContact = fn
}

function apply(r: Route) {
  route = r
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else scrollTo(0, 0)
  emit()
  requestAnimationFrame(() => ScrollTrigger.refresh())
}

if (typeof window !== 'undefined') {
  addEventListener('hashchange', () => {
    const next = parse(location.hash)
    if (next.page === 'contact') {
      history.replaceState(null, '', href(route.page === 'contact' ? { page: 'work' } : route))
      if (route.page === 'contact') apply({ page: 'work' })
      onContact?.()
      return
    }
    if (next.page === route.page && next.id === route.id) return
    pending = next
    runWipe(() => apply(next))
  })
}

function runWipe(swap: () => void) {
  if (prefersReducedMotion() || wipe !== 'idle') return swap()
  wipe = 'in'
  emit()
  sfx('whoosh')
  setTimeout(() => {
    swap()
    wipe = 'hold'
    emit()
    setTimeout(() => {
      wipe = 'out'
      emit()
      setTimeout(() => {
        wipe = 'idle'
        emit()
      }, LIFT_MS)
    }, HOLD_MS)
  }, COVER_MS)
}

/** The logo replays the opening scene (the reference does this); the site goes back to Work under it. */
let onReplay: (() => void) | null = null
export function setReplayHandler(fn: (() => void) | null) {
  onReplay = fn
}
export function replayIntro() {
  if (!onReplay) return navigate({ page: 'work' })
  onReplay()
  // swap to Work underneath while the intro covers the screen
  setTimeout(() => {
    if (route.page !== 'work') {
      pending = { page: 'work' }
      history.replaceState(null, '', '#/work')
      apply({ page: 'work' })
    } else {
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    }
  }, 120)
}

export function navigate(r: Route) {
  const h = href(r)
  if (location.hash === h || (!location.hash && h === '#/work')) {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { duration: 1.2 })
    else scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  location.hash = h
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useRoute = () => useSyncExternalStore(subscribe, () => route)
export const useWipe = () => useSyncExternalStore(subscribe, () => wipe)
export const usePending = () => useSyncExternalStore(subscribe, () => pending)
