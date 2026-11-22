import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { site } from '../data/site'
import { projects } from '../data/projects'

/**
 * Entry screen: code rain + a terminal typing real build lines, while a pair of dithered human hands (from a photo)
 * reach for each other. When the fingertips touch: spark, shockwave, and the site opens from the touch point.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const rain = useRef<HTMLCanvasElement>(null)
  const robot = useRef<HTMLDivElement>(null)
  const human = useRef<HTMLDivElement>(null)
  const sparkRef = useRef<SVGGElement>(null)
  const win = useRef<HTMLDivElement>(null)
  const [granted, setGranted] = useState(false)
  const title = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<string[]>([])
  const [pct, setPct] = useState(0)
  const tl = useRef<gsap.core.Timeline | null>(null)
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
      '> human <-> machine link ........... pending',
      '> waiting for contact_',
    ]
    let i = 0
    const id = setInterval(() => {
      setLines(script.slice(0, ++i))
      if (i >= script.length) clearInterval(id)
    }, prefersReducedMotion() ? 20 : 260)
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

  // Main sequence
  useEffect(() => {
    const reduced = prefersReducedMotion()
    if (reduced) {
      const t = setTimeout(finish, 900)
      return () => clearTimeout(t)
    }
    const t = gsap.timeline({ delay: 0.2 })
    tl.current = t
    // two human hands (the same dithered photo, one mirrored) meet at the stage centre (800, 478)
    gsap.set(human.current, { xPercent: -30, opacity: 0 })
    gsap.set(robot.current, { xPercent: 30, opacity: 0 })
    gsap.set(win.current, { scale: 0.6, opacity: 0 })
    gsap.set(sparkRef.current, { scale: 0, opacity: 0, transformOrigin: '800px 478px' })
    t.to(win.current, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' }, 0.1)
      .to(human.current, { opacity: 1, duration: 0.9 }, 0.2)
      .to(robot.current, { opacity: 1, duration: 0.9 }, 0.2)
      // reach in, then hover just apart
      .to(human.current, { xPercent: 2, duration: 1.8, ease: 'power3.out' }, 0.2)
      .to(robot.current, { xPercent: -2, duration: 1.8, ease: 'power3.out' }, 0.2)
      .to(human.current, { xPercent: 6.4, duration: 1.0, ease: 'power2.inOut' }, 2.0)
      .to(robot.current, { xPercent: -6.4, duration: 1.0, ease: 'power2.inOut' }, 2.0)
      // contact
      .to(human.current, { xPercent: 7.1, duration: 0.22, ease: 'power2.in' }, 3.0)
      .to(robot.current, { xPercent: -7.1, duration: 0.22, ease: 'power2.in' }, 3.0)
      .call(() => setGranted(true), [], 3.2)
      .to(sparkRef.current, { scale: 1, opacity: 1, duration: 0.35, ease: 'expo.out' }, 3.22)
      .fromTo('[data-ring]', { attr: { r: 4 }, opacity: 0.9 }, { attr: { r: 520 }, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, immediateRender: false }, 3.22)
      .fromTo(title.current, { opacity: 0, y: 16, letterSpacing: '0.6em' }, { opacity: 1, y: 0, letterSpacing: '0.18em', duration: 0.9, ease: 'expo.out', immediateRender: false }, 3.35)
      .to('[data-flash]', { opacity: 0.25, duration: 0.12 }, 3.25)
      .to('[data-flash]', { opacity: 0, duration: 0.6 }, 3.37)
      // open the site from the touch point
      .to(root.current, { clipPath: 'circle(0% at 50% 48%)', duration: 1.1, ease: 'expo.inOut' }, 4.35)
      .add(finish)
    return () => {
      t.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Hold before contact until the page is ready (never more than a few seconds)
  useEffect(() => {
    const t = tl.current
    if (!t) return
    if (pct < 100 && t.time() > 2.95 && t.time() < 3.0) t.pause()
    if (pct >= 100 && t.paused()) t.play()
  }, [pct])

  const fastForward = () => {
    const t = tl.current
    if (!t || finished.current) return finish()
    if (t.time() < 3.0) t.seek(3.0).play()
    else t.timeScale(2.5)
  }

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] overflow-hidden bg-void [clip-path:circle(150%_at_50%_48%)]"
      role="dialog"
      aria-label="Intro"
      onClick={fastForward}
    >
      <canvas ref={rain} className="absolute inset-0 h-full w-full opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_30%_at_50%_48%,rgb(3_4_7/0.75),rgb(3_4_7/0.15)_75%)]" />

      {/* terminal */}
      <pre className="pointer-events-none absolute left-5 top-5 max-w-[92vw] whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-ice/80 sm:left-10 sm:top-8 sm:text-[11px]" aria-hidden="true">
        {lines.join('\n')}
        <span className="animate-pulse">▍</span>
      </pre>

      {/* hands */}
      <div
        className="absolute left-1/2 top-[48%] aspect-[1600/1067] w-[240vw] -translate-x-1/2 -translate-y-[44.8%] sm:w-[max(112vw,150svh)] lg:w-[max(108vw,150svh)]"
        aria-hidden="true"
      >
        {/* retro window between the fingertips */}
        <div
          ref={win}
          className="absolute left-1/2 top-[44.8%] w-[22%] -translate-x-1/2 -translate-y-1/2 border-2 border-snow bg-void font-mono text-snow shadow-[6px_6px_0_rgb(37_99_255/0.9)]"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-electric to-neon px-[3%] py-[1.5%]">
            <span className="text-[clamp(9px,1vw,15px)] font-medium tracking-[0.12em]">PROJECT.EXE</span>
            <span className="flex gap-[6%]">
              {['_', '□', '×'].map((b) => (
                <span key={b} className="flex aspect-square w-[clamp(12px,1.3vw,20px)] items-center justify-center border border-snow bg-void text-[clamp(8px,0.8vw,12px)] leading-none">
                  {b}
                </span>
              ))}
            </span>
          </div>
          <div className="space-y-[4%] p-[5%] text-[clamp(8px,0.85vw,13px)] leading-relaxed">
            <p className="text-ice">C:&gt; run {site.brand.toLowerCase()}</p>
            <div className="h-[clamp(8px,0.9vw,14px)] w-full border border-snow/70 p-[2px]">
              <div className="h-full bg-neon transition-[width] duration-200" style={{ width: `${granted ? 100 : Math.min(96, pct)}%` }} />
            </div>
            <p className={granted ? 'text-emerald-300' : 'text-mute'}>{granted ? 'ACCESS GRANTED' : 'waiting for a human touch_'}</p>
          </div>
        </div>
        <div ref={human} className="absolute inset-0">
          <img src="/intro/hand-dither.png" alt="" draggable={false} className="absolute left-0 top-0 h-full w-[47.5%] max-w-none [image-rendering:pixelated] [mask-image:linear-gradient(to_right,transparent_8%,black_40%)]" />
        </div>
        <div ref={robot} className="absolute inset-0">
          <img src="/intro/hand-dither.png" alt="" draggable={false} className="absolute right-0 top-0 h-full w-[47.5%] max-w-none -scale-x-100 [image-rendering:pixelated] [mask-image:linear-gradient(to_right,transparent_8%,black_40%)]" />
        </div>
        <svg viewBox="0 0 1600 1067" className="absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="spark">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.25" stopColor="#8bd8ff" />
              <stop offset="0.6" stopColor="#2563ff" stopOpacity="0.5" />
              <stop offset="1" stopColor="#2563ff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g ref={sparkRef}>
            <circle cx={800} cy={478} r={50} fill="url(#spark)" />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2
              return <line key={i} x1={800 + Math.cos(a) * 12} y1={478 + Math.sin(a) * 12} x2={800 + Math.cos(a) * (i % 2 ? 40 : 75)} y2={478 + Math.sin(a) * (i % 2 ? 40 : 75)} stroke="#8bd8ff" strokeWidth={2} strokeLinecap="round" />
            })}
          </g>
          {[0, 1, 2].map((i) => (
            <circle key={i} data-ring cx={800} cy={478} r={0} fill="none" stroke="#00a3ff" strokeWidth={2} opacity={0} />
          ))}
        </svg>
      </div>

      <div data-flash className="pointer-events-none absolute inset-0 bg-ice opacity-0" />

      <div ref={title} className="pointer-events-none absolute inset-x-0 bottom-[12%] text-center opacity-0">
        <p className="font-display text-[clamp(28px,4vw,56px)] font-medium text-snow">{site.brand}</p>
        <p className="mt-2 font-mono text-[11px] tracking-[0.3em] text-ice uppercase">Connection established</p>
      </div>

      {/* footer */}
      <div className="absolute inset-x-0 bottom-6 flex items-center justify-between px-5 font-mono text-[10px] tracking-[0.22em] text-mute uppercase sm:px-10">
        <span className="tabular-nums">Loading {String(Math.round(pct)).padStart(3, '0')}%<span className="ml-4 hidden normal-case tracking-normal text-mute/60 sm:inline">Photo: Tara Winstead / Pexels</span></span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            finish()
          }}
          className="rounded-full border border-line px-4 py-2 text-snow hover:border-ice/60"
        >
          Skip intro
        </button>
      </div>
    </div>
  )
}
