import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'
import { Walker, STRIDE, type WalkerApi } from './Walker'

/**
 * Opening scene: the screen is a solid black wall. A character walks in from the left,
 * leans into the wall and pushes it off to the right, uncovering the name.
 * Then the whole scene lifts away to show the site. Click, tap or press a key to skip.
 */
export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const walker = useRef<WalkerApi | null>(null)
  const done = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    // the site comes down from the top like a curtain over the name
    const leave = (ms = 700) => {
      onReveal()
      el.style.transition = `clip-path ${ms}ms cubic-bezier(0.7,0,0.2,1)`
      el.style.clipPath = 'inset(100% 0 0 0)'
      setTimeout(finish, ms)
    }
    if (prefersReducedMotion()) {
      if (wall.current) wall.current.style.transform = 'translateX(100%)'
      const id = setTimeout(() => leave(400), 900)
      return () => clearTimeout(id)
    }

    let raf = 0
    let start = 0
    let phi = 0
    let lastX = 0
    let ended = false
    const W = () => innerWidth
    const s = () => Math.min(1.4, Math.max(0.6, innerHeight / 720))
    // Where the wall's edge is (share of the screen width) over time, read frame by frame from the reference:
    // a quick first shove, a pause, a second shove, a long strain against the name, then one big push off the screen.
    const KEYS: [number, number][] = [
      [0, 0],
      [0.2, 0.04],
      [0.4, 0.22],
      [0.6, 0.29],
      [1.0, 0.33],
      [1.2, 0.48],
      [1.4, 0.58],
      [2.2, 0.61],
      [2.4, 0.65],
      [2.6, 0.7],
      [2.8, 0.82],
      [3.0, 1.06],
    ]
    const edge = (t: number) => {
      if (t <= 0) return 0
      for (let i = 1; i < KEYS.length; i++) {
        const [t1, v1] = KEYS[i]
        const [t0, v0] = KEYS[i - 1]
        if (t <= t1) {
          const k = (t - t0) / (t1 - t0)
          return v0 + (v1 - v0) * (k * k * (3 - 2 * k))
        }
      }
      return KEYS[KEYS.length - 1][1]
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!start) start = now
      const t = (now - start) / 1000
      const scale = s()
      const wallX = edge(t) * W()
      // once the wall is gone he stumbles on and walks off to the right
      const x = t <= 3 ? wallX : wallX + (t - 3) * W() * 0.9
      const dx = x - lastX
      // while he strains against a wall that barely moves, the feet still scrabble
      phi += dx > 0.5 ? (dx / (STRIDE * scale)) * Math.PI : 0.05
      lastX = x
      if (wall.current) wall.current.style.transform = `translateX(${Math.min(W() * 1.2, wallX)}px)`
      if (svg.current) svg.current.setAttribute('viewBox', `0 0 ${W()} ${innerHeight}`)
      walker.current?.pose(x, innerHeight / 2 + 170 * scale, phi, scale, dx > 2 ? 0.7 : 1)
      if (t >= 3.4 && !ended) {
        ended = true
        cancelAnimationFrame(raf)
        // the name holds on its own for a moment, then the site drops over it
        setTimeout(() => leave(700), 1100)
      }
    }
    const kick = setTimeout(() => {
      sfx('whoosh')
      raf = requestAnimationFrame(tick)
    }, 200)

    const skip = () => {
      if (ended) return
      ended = true
      cancelAnimationFrame(raf)
      leave(600)
    }
    el.addEventListener('pointerdown', skip)
    addEventListener('keydown', skip)
    return () => {
      clearTimeout(kick)
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, onReveal])

  return (
    <div ref={root} className="fixed inset-0 z-[400] overflow-hidden bg-[#1a1a19]" style={{ clipPath: 'inset(0% 0 0 0)' }} role="status" aria-label="Loading">
      {/* what the wall uncovers */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
        <div className="serif-caps text-center text-[clamp(44px,11vh,120px)] leading-[0.86] tracking-[-0.01em] text-accent">
          Jahongir
          <span className="block">Jaloliddinov</span>
        </div>
      </div>
      <div className="grain-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* the wall */}
      <div ref={wall} className="absolute inset-y-0 left-0 w-[140vw] bg-black shadow-[-40px_0_80px_rgb(0_0_0/0.85)]" style={{ transform: 'translateX(0px)' }} aria-hidden="true">
        <div className="absolute inset-y-0 left-0 w-px bg-snow/40" />
        <div className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white/[0.06] to-transparent" />
      </div>

      {/* the character */}
      <svg ref={svg} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <Walker api={walker} />
      </svg>

      <button type="button" className="micro absolute bottom-5 right-5 z-10 text-snow/50 hover:text-snow">
        {t.skipIntro} →
      </button>
    </div>
  )
}
