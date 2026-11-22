import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { experiments, type Experiment } from '../data/content'
import { SectionHeading, FadeIn } from '../components/ui'
import { useInView } from '../hooks/useInView'
import { prefersReducedMotion } from '../lib/env'
import { scrollToId } from '../lib/scroll'

const SIZE: Record<Experiment['size'], string> = {
  wide: 'md:col-span-2',
  tall: 'md:row-span-2',
  small: '',
}

export function Lab() {
  return (
    <section id="lab" className="relative bg-abyss py-28 sm:py-40" aria-label="Experiments">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading index="05" label="Experiments" title={<>Digital <em>lab</em></>} />
          <p className="max-w-sm text-[15px] leading-relaxed text-mute lg:pb-4">
            Small live experiments in motion, 3D and interaction. Every one of them runs right here in your browser, so go ahead and play.
          </p>
        </div>
        <div className="mt-16 grid auto-rows-[300px] gap-3 md:grid-cols-3">
          {experiments.map((e, i) => (
            <FadeIn key={e.id} delay={(i % 3) * 0.06} className={SIZE[e.size]}>
              <LabCard e={e} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

function LabCard({ e }: { e: Experiment }) {
  const [ref, inView] = useInView<HTMLDivElement>('100px')
  return (
    <article ref={ref} className="group relative h-full overflow-hidden rounded-md border border-line bg-void">
      <div className="absolute inset-0">{inView && <Preview kind={e.kind} />}</div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
        <div>
          <p className="section-index">{e.tag}</p>
          <h3 className="mt-2 font-display text-2xl tracking-[-0.02em] text-snow">{e.title}</h3>
          <p className="mt-1 max-w-xs text-[13px] leading-snug text-mute">{e.description}</p>
        </div>
        {e.link && (
          <button
            type="button"
            onClick={() => scrollToId(e.link!.slice(1))}
            className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-snow hover:border-ice/60"
            aria-label={`See ${e.title} in use`}
          >
            <ArrowUpRight size={16} />
          </button>
        )}
      </div>
    </article>
  )
}

function Preview({ kind }: { kind: Experiment['kind'] }) {
  switch (kind) {
    case 'particles':
      return <ParticleField />
    case 'waves':
      return <Waves />
    case 'grid':
      return <ReactiveGrid />
    case 'glitch':
      return <GlitchSignal />
    case 'globe':
      return <MiniOrbit />
    default:
      return null
  }
}

/** Shared canvas hook: sizes to parent, gives pointer in canvas pixels, pauses for reduced motion. */
function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: { x: number; y: number; on: boolean }) => void) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const dpr = Math.min(devicePixelRatio, 2)
    const fit = () => {
      c.width = c.clientWidth * dpr
      c.height = c.clientHeight * dpr
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(c)
    const p = { x: -9999, y: -9999, on: false }
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      p.x = (e.clientX - r.left) * dpr
      p.y = (e.clientY - r.top) * dpr
      p.on = true
    }
    const leave = () => {
      p.on = false
      p.x = p.y = -9999
    }
    c.addEventListener('pointermove', move)
    c.addEventListener('pointerleave', leave)
    const reduced = prefersReducedMotion()
    let raf = 0
    const start = performance.now()
    const loop = () => {
      draw(ctx, c.width, c.height, reduced ? 0 : (performance.now() - start) / 1000, p)
      if (!reduced) raf = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      c.removeEventListener('pointermove', move)
      c.removeEventListener('pointerleave', leave)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ref
}

function ParticleField() {
  const pts = useRef(Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.0006, vy: (Math.random() - 0.5) * 0.0006, ox: 0, oy: 0 })))
  const ref = useCanvas((ctx, w, h, _t, p) => {
    ctx.clearRect(0, 0, w, h)
    const arr = pts.current
    for (const a of arr) {
      a.x = (a.x + a.vx + 1) % 1
      a.y = (a.y + a.vy + 1) % 1
      const px = a.x * w
      const py = a.y * h
      const dx = px - p.x
      const dy = py - p.y
      const d = Math.hypot(dx, dy)
      const push = d < 140 ? (140 - d) / 140 : 0
      a.ox += ((dx / (d || 1)) * push * 40 - a.ox) * 0.1
      a.oy += ((dy / (d || 1)) * push * 40 - a.oy) * 0.1
    }
    ctx.lineWidth = 1
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i]
      const ax = a.x * w + a.ox
      const ay = a.y * h + a.oy
      for (let j = i + 1; j < arr.length; j++) {
        const b = arr[j]
        const bx = b.x * w + b.ox
        const by = b.y * h + b.oy
        const d = Math.hypot(ax - bx, ay - by)
        if (d < 110) {
          ctx.strokeStyle = `rgba(37,99,255,${(1 - d / 110) * 0.5})`
          ctx.beginPath()
          ctx.moveTo(ax, ay)
          ctx.lineTo(bx, by)
          ctx.stroke()
        }
      }
      ctx.fillStyle = '#8bd8ff'
      ctx.fillRect(ax - 1, ay - 1, 2.2, 2.2)
    }
  })
  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />
}

function Waves() {
  const ref = useCanvas((ctx, w, h, t, p) => {
    ctx.clearRect(0, 0, w, h)
    const rows = 22
    for (let r = 0; r < rows; r++) {
      const y0 = (h * 0.15) + (r / rows) * h * 0.75
      ctx.beginPath()
      for (let x = 0; x <= w; x += 8) {
        const d = p.on ? Math.exp(-((x - p.x) ** 2 + (y0 - p.y) ** 2) / 9000) : 0
        const y = y0 + Math.sin(x * 0.012 + t * 1.4 + r * 0.5) * (6 + r * 0.6) - d * 40
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = `rgba(${r % 4 === 0 ? '139,216,255' : '37,99,255'},${0.15 + (r / rows) * 0.6})`
      ctx.lineWidth = 1
      ctx.stroke()
    }
  })
  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />
}

function ReactiveGrid() {
  const heat = useRef<Float32Array | null>(null)
  const ref = useCanvas((ctx, w, h, t, p) => {
    const size = 26 * Math.min(devicePixelRatio, 2)
    const cols = Math.ceil(w / size)
    const rows = Math.ceil(h / size)
    if (!heat.current || heat.current.length !== cols * rows) heat.current = new Float32Array(cols * rows)
    const hm = heat.current
    ctx.clearRect(0, 0, w, h)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x
        const cx = x * size + size / 2
        const cy = y * size + size / 2
        const d = Math.hypot(cx - p.x, cy - p.y)
        if (d < size * 3) hm[i] = Math.min(1, hm[i] + (1 - d / (size * 3)) * 0.35)
        hm[i] *= 0.95
        const ambient = (Math.sin(x * 0.4 + t * 1.5) * Math.cos(y * 0.5 - t) + 1) * 0.04
        const v = hm[i] + ambient
        ctx.fillStyle = `rgba(${v > 0.5 ? '139,216,255' : '37,99,255'},${Math.min(0.9, 0.06 + v)})`
        const s = size * (0.18 + v * 0.5)
        ctx.fillRect(cx - s / 2, cy - s / 2, s, s)
      }
    }
  })
  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />
}

function GlitchSignal() {
  const chars = '!<>-_\\/[]{}=+*^?#01'
  const words = ['SIGNAL', 'DECODE', 'BUILD', 'EXPLORE']
  const [text, setText] = useState(words[0])
  const [i, setI] = useState(0)
  const scramble = () => {
    const target = words[(i + 1) % words.length]
    setI((v) => v + 1)
    if (prefersReducedMotion()) {
      setText(target)
      return
    }
    let frame = 0
    const id = setInterval(() => {
      frame++
      setText(
        target
          .split('')
          .map((ch, k) => (k < frame / 2 ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join(''),
      )
      if (frame / 2 >= target.length) clearInterval(id)
    }, 40)
  }
  return (
    <button
      type="button"
      onMouseEnter={scramble}
      onClick={scramble}
      className="flex h-full w-full items-start justify-center bg-[repeating-linear-gradient(0deg,transparent_0_3px,rgb(139_216_255/0.04)_3px_4px)] pt-16"
      aria-label="Scramble the signal"
    >
      <span className="glitch display text-6xl text-snow" data-text={text}>
        {text}
      </span>
    </button>
  )
}

function MiniOrbit() {
  const n = 14
  return (
    <div className="flex h-full items-center justify-center pb-24 [perspective:700px]" aria-hidden="true">
      <div className="relative h-0 w-0 [transform-style:preserve-3d] [animation:spin-y_18s_linear_infinite]">
        {Array.from({ length: n }, (_, i) => {
          const lat = Math.asin(1 - ((i + 0.5) / n) * 2) * (180 / Math.PI) * 0.8
          const lon = i * 137.5
          return (
            <div
              key={i}
              className="absolute -ml-6 -mt-4 h-8 w-12 rounded-[3px] border border-ice/40 bg-electric/20 [backface-visibility:hidden]"
              style={{ transform: `rotateY(${lon}deg) rotateX(${-lat}deg) translateZ(110px)` }}
            />
          )
        })}
        {[-45, 0, 45].map((l) => (
          <div key={l} className="absolute rounded-full border border-ice/15" style={{ width: 220 * Math.cos((l * Math.PI) / 180), height: 220 * Math.cos((l * Math.PI) / 180), marginLeft: -110 * Math.cos((l * Math.PI) / 180), marginTop: -110 * Math.cos((l * Math.PI) / 180), transform: `translateY(${-110 * Math.sin((l * Math.PI) / 180)}px) rotateX(90deg)` }} />
        ))}
      </div>
    </div>
  )
}
