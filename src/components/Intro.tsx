import { useEffect, useRef, useState } from 'react'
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
  const [log, setLog] = useState(0)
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
    const leave = (ms = 1100) => {
      onReveal()
      el.style.transition = `clip-path ${ms}ms cubic-bezier(0.7,0,0.2,1)`
      el.style.clipPath = 'inset(100% 0 0 0)'
      setTimeout(finish, ms)
    }
    if (prefersReducedMotion()) {
      if (wall.current) wall.current.style.transform = 'translateX(100%)'
      setLog(3)
      const id = setTimeout(() => leave(400), 900)
      return () => clearTimeout(id)
    }

    let raf = 0
    let start = 0
    let phi = 0
    let lastX = 0
    let ended = false
    let shown = 0
    const W = () => innerWidth
    const s = () => Math.min(1.4, Math.max(0.6, innerHeight / 720))
    const T = 3600 // push duration
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!start) start = now
      const t = (now - start) / T
      const scale = s()
      const endX = W() + 120 * scale
      const p = Math.min(1, t)
      // a heavy wall: slow to get going, then steady
      const e = (p < 0.3 ? (p * p) / 0.6 : p - 0.15) / 0.85
      const x = Math.min(endX, -40 * scale + e * (endX + 40 * scale))
      phi += ((x - lastX) / (STRIDE * scale)) * Math.PI
      lastX = x
      if (wall.current) wall.current.style.transform = `translateX(${x}px)`
      if (svg.current) svg.current.setAttribute('viewBox', `0 0 ${W()} ${innerHeight}`)
      walker.current?.pose(x, innerHeight / 2 + 170 * scale, phi, scale, p < 0.25 ? 1 : 0.7)
      const step = p >= 0.8 ? 2 : p >= 0.55 ? 1 : 0
      if (step !== shown) {
        shown = step
        setLog(step)
      }
      if (p >= 1 && !ended) {
        ended = true
        setLog(3)
        cancelAnimationFrame(raf)
        setTimeout(() => leave(), 1300)
      }
    }
    const kick = setTimeout(() => {
      sfx('whoosh')
      raf = requestAnimationFrame(tick)
    }, 250)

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
    <div ref={root} className="fixed inset-0 z-[400] overflow-hidden bg-[#111]" style={{ clipPath: 'inset(0% 0 0 0)' }} role="status" aria-label="Loading">
      {/* what the wall uncovers */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
        <div className="serif-caps text-center text-[clamp(72px,16vw,250px)] leading-[0.8] text-accent">
          Jahongir
          <span className="mt-2 block text-[0.42em] tracking-[0.03em]">Jaloliddinov</span>
        </div>
        <ul className="mt-8 h-14 font-mono text-[11px] leading-[1.6] text-snow/55">
          {t.intro.slice(0, log).map((line, i) => (
            <li key={line} className="fade-up">
              <span className="text-accent">&gt;</span> {line} {i < 2 ? <span className="text-snow">ok</span> : <span className="inline-block h-[1em] w-[0.6em] translate-y-[2px] bg-snow [animation:caret_1s_steps(1)_infinite]" />}
            </li>
          ))}
        </ul>
      </div>
      <div className="grain-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* the wall */}
      <div ref={wall} className="absolute inset-y-0 left-0 w-[140vw] bg-black shadow-[-40px_0_80px_rgb(0_0_0/0.85)]" style={{ transform: 'translateX(0px)' }} aria-hidden="true">
        <div className="absolute inset-y-0 left-0 w-px bg-snow/25" />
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
