import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './env'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Smooth scrolling (disabled for reduced motion), synced with GSAP ScrollTrigger. */
export function initSmoothScroll() {
  if (prefersReducedMotion() || lenis) return
  lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

/** The smooth-scroll instance, or null when it is off (reduced motion). */
export const getLenis = () => lenis

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6, force: true })
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  history.replaceState(null, '', id === 'home' ? location.pathname : `#${id}`)
}

/** Pause page scrolling while a modal is open. */
let locks = 0
export function lockScroll(locked: boolean) {
  locks = Math.max(0, locks + (locked ? 1 : -1))
  const on = locks > 0
  if (lenis) {
    if (on) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = on ? 'hidden' : ''
}

export { gsap, ScrollTrigger }
