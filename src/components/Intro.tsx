import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { site } from '../data/site'
import { projects } from '../data/projects'
import { HandDefs, HumanHand, RobotHand } from './Hands'

/**
 * Entry screen: code rain + a terminal typing real build lines, while a robotic hand and a human hand
 * reach for each other. When the fingertips touch: spark, shockwave, and the site opens from the touch point.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const rain = useRef<HTMLCanvasElement>(null)
  const robot = useRef<SVGGElement>(null)
  const human = useRef<SVGGElement>(null)
  const sparkRef = useRef<SVGGElement>(null)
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
    const narrow = innerWidth < 768
    const gap = narrow ? 160 : 260
    const t = gsap.timeline({ delay: 0.2 })
    tl.current = t
    gsap.set(robot.current, { x: -gap - 380, opacity: 0 })
    gsap.set(human.current, { x: gap + 380, opacity: 0 })
    gsap.set(sparkRef.current, { scale: 0, opacity: 0, transformOrigin: '600px 289px' })
    t.to(robot.current, { opacity: 1, duration: 0.6 }, 0)
      .to(human.current, { opacity: 1, duration: 0.6 }, 0)
      // reach in, then hover just apart
      .to(robot.current, { x: -gap * 0.35, duration: 1.8, ease: 'power3.out' }, 0)
      .to(human.current, { x: gap * 0.35, duration: 1.8, ease: 'power3.out' }, 0)
      .to(robot.current, { x: -8, duration: 1.1, ease: 'power2.inOut' }, 1.9)
      .to(human.current, { x: 8, duration: 1.1, ease: 'power2.inOut' }, 1.9)
      // contact
      .to(robot.current, { x: 0, duration: 0.25, ease: 'power2.in' }, 3.0)
      .to(human.current, { x: 0, duration: 0.25, ease: 'power2.in' }, 3.0)
      .to(sparkRef.current, { scale: 1, opacity: 1, duration: 0.35, ease: 'expo.out' }, 3.22)
      .fromTo('[data-ring]', { attr: { r: 4 }, opacity: 0.9 }, { attr: { r: 520 }, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, immediateRender: false }, 3.22)
      .fromTo(title.current, { opacity: 0, y: 16, letterSpacing: '0.6em' }, { opacity: 1, y: 0, letterSpacing: '0.18em', duration: 0.9, ease: 'expo.out', immediateRender: false }, 3.35)
      .to('[data-flash]', { opacity: 0.55, duration: 0.12 }, 3.25)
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
      <canvas ref={rain} className="absolute inset-0 h-full w-full opacity-90" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_30%_at_50%_48%,rgb(3_4_7/0.75),rgb(3_4_7/0.15)_75%)]" />

      {/* terminal */}
      <pre className="pointer-events-none absolute left-5 top-5 max-w-[92vw] whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-ice/80 sm:left-10 sm:top-8 sm:text-[11px]" aria-hidden="true">
        {lines.join('\n')}
        <span className="animate-pulse">▍</span>
      </pre>

      {/* hands */}
      <svg viewBox="0 0 1200 600" className="absolute left-1/2 top-[48%] w-[200vw] max-w-none -translate-x-1/2 -translate-y-1/2 sm:w-[min(130vw,1700px)]" aria-hidden="true">
        <HandDefs />
        <g ref={robot}>
          <RobotHand />
        </g>
        <g ref={human}>
          <HumanHand />
        </g>
        <g ref={sparkRef}>
          <circle cx={600} cy={289} r={46} fill="url(#spark)" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return <line key={i} x1={600 + Math.cos(a) * 10} y1={289 + Math.sin(a) * 10} x2={600 + Math.cos(a) * (i % 2 ? 40 : 70)} y2={289 + Math.sin(a) * (i % 2 ? 40 : 70)} stroke="#8bd8ff" strokeWidth={1.5} strokeLinecap="round" />
          })}
        </g>
        {[0, 1, 2].map((i) => (
          <circle key={i} data-ring cx={600} cy={289} r={0} fill="none" stroke="#00a3ff" strokeWidth={1.5} opacity={0} />
        ))}
      </svg>

      <div data-flash className="pointer-events-none absolute inset-0 bg-ice opacity-0" />

      <div ref={title} className="pointer-events-none absolute inset-x-0 bottom-[18%] text-center opacity-0">
        <p className="font-display text-[clamp(28px,4vw,56px)] font-medium text-snow">{site.brand}</p>
        <p className="mt-2 font-mono text-[11px] tracking-[0.3em] text-ice uppercase">Connection established</p>
      </div>

      {/* footer */}
      <div className="absolute inset-x-0 bottom-6 flex items-center justify-between px-5 font-mono text-[10px] tracking-[0.22em] text-mute uppercase sm:px-10">
        <span className="tabular-nums">Loading {String(Math.round(pct)).padStart(3, '0')}%</span>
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
