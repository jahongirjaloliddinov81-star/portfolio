import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { site } from '../data/site'
import { projects } from '../data/projects'

/**
 * Entry screen: code rain behind a terminal that types real lines about this site and its projects.
 * When the page is ready the terminal prints ACCESS GRANTED and the site opens from the centre.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const rain = useRef<HTMLCanvasElement>(null)
  const term = useRef<HTMLDivElement>(null)
  const [granted, setGranted] = useState(false)
  const [lines, setLines] = useState<string[]>([])
  const [pct, setPct] = useState(0)
  const finished = useRef(false)

  // Code rain (canvas, blue on black)
  useEffect(() => {
    const c = rain.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const dpr = Math.min(devicePixelRatio, 2)
    const glyphs = '01{}[]()<>=+-*/;:.$#@&|!?~^%abcdefxyzconstletfnreturnasyncawaitimportexport'.split('')
    const size = 14
    let cols = 0
    let drops: number[] = []
    const fit = () => {
      c.width = innerWidth * dpr
      c.height = innerHeight * dpr
      cols = Math.ceil(innerWidth / size)
      drops = Array.from({ length: cols }, () => Math.random() * -60)
    }
    fit()
    const reduced = prefersReducedMotion()
    let raf = 0
    let last = 0
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (t - last < 45) return
      last = t
      ctx.fillStyle = 'rgba(3,4,7,0.09)'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.font = `${size * dpr}px "JetBrains Mono", monospace`
      for (let i = 0; i < cols; i++) {
        const ch = glyphs[(Math.random() * glyphs.length) | 0]
        const y = drops[i] * size
        const head = Math.random() > 0.975
        ctx.fillStyle = head ? 'rgba(244,247,255,1)' : i % 7 === 0 ? 'rgba(139,216,255,0.9)' : 'rgba(0,163,255,0.75)'
        ctx.fillText(ch, i * size * dpr, y * dpr)
        if (y > innerHeight && Math.random() > 0.975) drops[i] = Math.random() * -20
        drops[i] += 1
      }
    }
    if (!reduced) raf = requestAnimationFrame(draw)
    addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
    }
  }, [])

  // Terminal: real lines about this site and its projects
  useEffect(() => {
    const script = [
      `$ ssh guest@${site.brand.toLowerCase()}`,
      '> handshake ........................ ok',
      '> loading webgl shaders ............ ok',
      ...projects.map((p) => `> mount ${p.id.padEnd(18, '.')} ${p.status.toLowerCase()}`),
      '> security headers ................. strict',
      '> human <-> machine link ........... ok',
      '> opening portfolio ...',
    ]
    let i = 0
    const id = setInterval(() => {
      setLines(script.slice(0, ++i))
      if (i >= script.length) clearInterval(id)
    }, prefersReducedMotion() ? 20 : 230)
    return () => clearInterval(id)
  }, [])

  // Real loading progress
  useEffect(() => {
    let loaded = document.readyState === 'complete'
    const onLoad = () => (loaded = true)
    addEventListener('load', onLoad)
    const start = performance.now()
    const id = setInterval(() => {
      const t = performance.now() - start
      setPct((p) => (t > 6000 ? 100 : loaded ? Math.min(100, p + 9) : Math.min(92, p + Math.max(0.5, (92 - p) * 0.06))))
    }, 60)
    return () => {
      clearInterval(id)
      removeEventListener('load', onLoad)
    }
  }, [])

  const finish = () => {
    if (finished.current) return
    finished.current = true
    onDone()
  }

  const scriptDone = lines.length >= projects.length + 6

  // When the script has run and the page is ready: ACCESS GRANTED, then open the site
  useEffect(() => {
    if (!scriptDone || pct < 100 || granted) return
    setGranted(true)
    if (prefersReducedMotion()) {
      const id = setTimeout(finish, 500)
      return () => clearTimeout(id)
    }
    const tl = gsap.timeline({ delay: 0.75, onComplete: finish })
    tl.to(term.current, { scale: 1.04, duration: 0.25, ease: 'power2.out' })
      .to('[data-flash]', { opacity: 0.25, duration: 0.1 }, '<')
      .to('[data-flash]', { opacity: 0, duration: 0.5 })
      .to(term.current, { scale: 0.96, opacity: 0, filter: 'blur(6px)', duration: 0.5, ease: 'power3.in' }, '-=0.35')
      .to(root.current, { clipPath: 'circle(0% at 50% 50%)', duration: 1, ease: 'expo.inOut' }, '-=0.25')
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scriptDone, pct])

  // Terminal pops in
  useEffect(() => {
    if (prefersReducedMotion() || !term.current) return
    gsap.fromTo(term.current, { y: 24, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out', delay: 0.1 })
  }, [])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-void px-4 [clip-path:circle(150%_at_50%_50%)]"
      role="dialog"
      aria-label="Intro"
      onClick={finish}
    >
      <canvas ref={rain} className="absolute inset-0 h-full w-full opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_40%_at_50%_50%,rgb(3_4_7/0.85),rgb(3_4_7/0.2)_80%)]" />

      {/* the terminal */}
      <div ref={term} className="relative w-full max-w-[640px] overflow-hidden rounded-xl border border-ice/25 bg-void/85 shadow-[0_30px_100px_rgb(0_0_0/0.7),0_0_60px_rgb(37_99_255/0.25)] backdrop-blur-md">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-red-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-300/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="ml-3 font-mono text-[11px] text-mute">guest@{site.brand.toLowerCase()} — zsh</span>
        </div>
        <pre className="min-h-[300px] whitespace-pre-wrap px-5 py-4 font-mono text-[12px] leading-[1.9] text-ice/85 sm:text-[13px]" aria-live="polite">
          {lines.join(String.fromCharCode(10))}
          {granted && (
            <>
              {String.fromCharCode(10)}
              <span className="font-medium text-emerald-300">{'>'} ACCESS GRANTED — welcome to {site.brand}</span>
            </>
          )}
          <span className="animate-pulse text-snow">▍</span>
        </pre>
        <div className="flex items-center gap-3 border-t border-line px-5 py-3 font-mono text-[10px] tracking-[0.2em] text-mute uppercase">
          <span className="tabular-nums">{String(Math.round(pct)).padStart(3, '0')}%</span>
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-line">
            <span className="block h-full bg-gradient-to-r from-electric to-ice transition-[width] duration-150" style={{ width: `${pct}%` }} />
          </span>
        </div>
      </div>

      <div data-flash className="pointer-events-none absolute inset-0 bg-ice opacity-0" />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          finish()
        }}
        className="absolute bottom-6 right-5 rounded-full border border-line px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-snow uppercase hover:border-ice/60 sm:right-10"
      >
        Skip intro
      </button>
    </div>
  )
}
