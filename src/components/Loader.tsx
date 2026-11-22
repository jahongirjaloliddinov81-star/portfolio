import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { site } from '../data/site'

/**
 * Short cinematic intro. Progress follows real page loading (fonts + window load),
 * with a minimum of ~1.4s so the reveal reads, and a hard cap so it never blocks.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [pct, setPct] = useState(0)
  const doneRef = useRef(false)

  // Tiny particle system on a 2D canvas
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio, 2)
    const resize = () => {
      c.width = innerWidth * dpr
      c.height = innerHeight * dpr
    }
    resize()
    const pts = Array.from({ length: 90 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 40 + Math.random() * 220,
      s: 0.002 + Math.random() * 0.006,
      z: Math.random(),
    }))
    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      const cx = c.width / 2
      const cy = c.height / 2
      for (const p of pts) {
        p.a += p.s
        const x = cx + Math.cos(p.a) * p.r * dpr
        const y = cy + Math.sin(p.a) * p.r * dpr * 0.42
        ctx.fillStyle = `rgba(${p.z > 0.6 ? '139,216,255' : '37,99,255'},${0.25 + p.z * 0.6})`
        ctx.fillRect(x, y, (1 + p.z) * dpr, (1 + p.z) * dpr)
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    const reduced = prefersReducedMotion()
    const start = performance.now()
    const minTime = reduced ? 200 : 1400
    let loaded = document.readyState === 'complete'
    const onLoad = () => (loaded = true)
    addEventListener('load', onLoad)
    document.fonts?.ready.then(() => undefined)

    let raf = 0
    let shown = 0
    const tick = () => {
      const t = performance.now() - start
      const target = loaded ? 100 : Math.min(90, (t / 2600) * 90)
      const timeCap = Math.min(100, (t / minTime) * 100)
      shown += (Math.min(target, timeCap) - shown) * 0.12
      if (t > 4000) shown = 100 // never block longer than 4s
      const v = Math.min(100, Math.round(shown + 0.4))
      setPct(v)
      if (v >= 100 && !doneRef.current) {
        doneRef.current = true
        finish(reduced)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('load', onLoad)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function finish(reduced: boolean) {
    const el = root.current
    if (!el || reduced) {
      onDone()
      return
    }
    gsap
      .timeline({ onComplete: onDone })
      .to(el.querySelectorAll('[data-l]'), { y: -24, opacity: 0, stagger: 0.04, duration: 0.5, ease: 'power3.in' })
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.1')
  }

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-void [clip-path:inset(0_0_0_0)]"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${pct}%`}
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="relative flex flex-col items-center gap-6 text-center">
        <p data-l className="label">Initializing experience</p>
        <h1 data-l className="display text-5xl text-snow sm:text-7xl">
          <span className="text-glow">{site.brand.split('.')[0]}</span>
          <span className="text-neon">.DEV</span>
        </h1>
        <div data-l className="flex w-64 flex-col gap-3">
          <div className="h-px w-full bg-line">
            <div className="h-px bg-gradient-to-r from-electric to-ice transition-[width] duration-150" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between font-mono text-[11px] tracking-[0.2em] text-mute">
            <span>LOADING DIGITAL WORLD...</span>
            <span className="text-ice tabular-nums">{String(pct).padStart(3, '0')}%</span>
          </div>
        </div>
      </div>
      <div data-l className="label absolute bottom-6 left-6 hidden sm:block">SYS / 3D · WEBGL</div>
      <div data-l className="label absolute bottom-6 right-6 hidden sm:block">v2.0 · 2026</div>
    </div>
  )
}
