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
let wipe: 'idle' | 'in' | 'out' = 'idle'
/** Where the current wipe is heading, so the panel can name it. */
let pending: Route = route
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

const WIPE_MS = 750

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
    if (next.page === route.page && next.id === route.id) return
    pending = next
    runWipe(() => apply(next))
  })
}

function runWipe(swap: () => void) {
  if (prefersReducedMotion()) return swap()
  wipe = 'in'
  emit()
  sfx('whoosh')
  setTimeout(() => {
    swap()
    wipe = 'out'
    emit()
    setTimeout(() => {
      wipe = 'idle'
      emit()
    }, WIPE_MS)
  }, WIPE_MS)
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
