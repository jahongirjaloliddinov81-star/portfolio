import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'
import { useEntries } from '../data/entries'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { navigate } from '../lib/router'
import { sfx } from '../lib/sound'

/** Wheel distance (px) that moves the ribbon by one screen. */
const WHEEL_PER_CARD = 120
/** Touch distance (px) that moves the ribbon by one screen. */
const SWIPE_PER_CARD = 70

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Selected work. The page itself never scrolls: one screen, and the wheel, a swipe or the arrow keys
 * move a diagonal ribbon of screens. Earlier screens drift off to the top right, later ones wait at the bottom left.
 * Left: facts and a big counter. Right: the list of entries. Edge: the colours of the current screen.
 */
export function Work({ ready }: { ready: boolean }) {
  const { t } = useI18n()
  const entries = useEntries()
  const cards = useMemo(
    () =>
      entries.flatMap((e, ei) =>
        (e.project ? e.shots.filter((s) => !s.src.includes('mobile')).slice(0, 6) : e.shots).map((shot, si) => ({ e, ei, shot, si })),
      ),
    [entries],
  )
  const n = cards.length
  const firstCardOf = useMemo(() => entries.map((e) => cards.findIndex((c) => c.e.id === e.id)), [entries, cards])

  const stage = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const target = useRef(0)
  const [current, setCurrent] = useState(0)
  const card = cards[current] ?? cards[0]
  const e = card.e

  // Input: wheel, swipe and keys move the target; it snaps to the nearest screen when input stops
  useEffect(() => {
    let snap = 0
    const settle = () => {
      clearTimeout(snap)
      snap = window.setTimeout(() => {
        target.current = Math.round(target.current)
      }, 140)
    }
    const onWheel = (ev: WheelEvent) => {
      if ((ev.target as HTMLElement).closest('[data-lenis-prevent],[role=dialog]')) return
      ev.preventDefault()
      const px = ev.deltaMode === 1 ? ev.deltaY * 32 : ev.deltaMode === 2 ? ev.deltaY * innerHeight : ev.deltaY
      const dx = Math.abs(ev.deltaX) > Math.abs(px) ? ev.deltaX : px
      target.current += Math.max(-1.2, Math.min(1.2, dx / WHEEL_PER_CARD))
      settle()
    }
    let ty = 0
    let tx = 0
    const onStart = (ev: TouchEvent) => {
      ty = ev.touches[0].clientY
      tx = ev.touches[0].clientX
    }
    const onMove = (ev: TouchEvent) => {
      if ((ev.target as HTMLElement).closest('[data-lenis-prevent],[role=dialog]')) return
      const y = ev.touches[0].clientY
      const x = ev.touches[0].clientX
      const d = Math.abs(tx - x) > Math.abs(ty - y) ? tx - x : ty - y
      target.current += d / SWIPE_PER_CARD
      ty = y
      tx = x
      ev.preventDefault()
      settle()
    }
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).closest('input,textarea,[role=dialog]')) return
      const k = ev.key
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown' || k === ' ') target.current = Math.round(target.current) + 1
      else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp') target.current = Math.round(target.current) - 1
      else return
      ev.preventDefault()
    }
    addEventListener('wheel', onWheel, { passive: false })
    addEventListener('touchstart', onStart, { passive: true })
    addEventListener('touchmove', onMove, { passive: false })
    addEventListener('keydown', onKey)
    return () => {
      clearTimeout(snap)
      removeEventListener('wheel', onWheel)
      removeEventListener('touchstart', onStart)
      removeEventListener('touchmove', onMove)
      removeEventListener('keydown', onKey)
    }
  }, [])

  // The ribbon: ease toward the target, then place each screen on the diagonal
  const born = useRef(0)
  useEffect(() => {
    if (ready && !born.current) born.current = performance.now()
  }, [ready])
  useEffect(() => {
    const reduced = prefersReducedMotion()
    let pos = target.current
    let raf = 0
    let last = -1
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      pos += (target.current - pos) * (reduced ? 1 : 0.085)
      if (Math.abs(target.current - pos) < 0.0005) pos = target.current
      // entrance: the ribbon starts as a tall, stretched fan and swings into place
      const age = born.current ? Math.min(1, (now - born.current) / 1600) : 0
      const fan = reduced ? 1 : 1 + 2.2 * (1 - age) ** 3
      const lift = reduced ? 0 : (1 - age) ** 3
      const wide = innerWidth >= 1024
      const el0 = items.current[0]
      const w = el0?.offsetWidth ?? 360
      const stepX = w * (wide ? 0.62 : 0.78)
      const stepY = w * (wide ? 0.5 : 0.62)
      items.current.forEach((el, i) => {
        if (!el || i >= n) return
        // shortest way round, so the ribbon loops
        let d = (((i - pos) % n) + n) % n
        if (d > n / 2) d -= n
        const ad = Math.abs(d)
        if (ad > 5.2) {
          el.style.visibility = 'hidden'
          return
        }
        el.style.visibility = 'visible'
        const sgn = Math.sign(d)
        const near = Math.min(1, ad)
        const spread = ad * (1 + ad * 0.06) * fan
        const x = -sgn * spread * stepX
        const y = sgn * spread * stepY - lift * innerHeight * 0.35
        const z = -ad * 180
        const s = Math.max(0.42, 1 - ad * 0.14)
        el.style.transform =
          `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) ` +
          `rotateY(${(sgn * near * -32).toFixed(2)}deg) rotateX(${(sgn * near * 14).toFixed(2)}deg) rotateZ(${(sgn * near * -6).toFixed(2)}deg) scale(${s.toFixed(3)})`
        el.style.opacity = String(Math.max(0, Math.min(1, 3.8 - ad)) * (born.current || reduced ? 1 : 0))
        el.style.zIndex = String(100 - Math.round(ad * 10))
        el.style.filter = ad > 0.6 ? `brightness(${(1 - Math.min(0.55, (ad - 0.6) * 0.22)).toFixed(2)})` : 'none'
        el.tabIndex = ad < 0.5 ? 0 : -1
      })
      const idx = ((Math.round(pos) % n) + n) % n
      if (idx !== last) {
        if (last !== -1) sfx('tick')
        last = idx
        setCurrent(idx)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [n])

  const goTo = (i: number) => {
    const now = Math.round(target.current)
    let d = (((i - now) % n) + n) % n
    if (d > n / 2) d -= n
    target.current = now + d
  }
  const openCase = (id: string) => {
    sfx('click')
    navigate({ page: 'case', id })
  }
  const open = (i: number) => (i !== current ? goTo(i) : openCase(cards[i].e.id))
  const palette = usePalette(card.shot.src)
  const show = ready ? 'opacity-100' : 'opacity-0'

  return (
    <section aria-label={t.work.selected} className="relative h-[100svh] touch-none overflow-hidden">
      <h1 className="sr-only">
        {site.name}: {site.role}
      </h1>

      {/* Ribbon */}
      <div ref={stage} className="absolute inset-x-0 top-[17%] bottom-[30%] [perspective:1400px] lg:inset-y-0 lg:left-[var(--rail)] lg:right-[clamp(280px,24vw,360px)]">
        <div className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]">
          {cards.map((c, i) => (
            <button
              key={c.shot.src + i}
              ref={(el) => {
                items.current[i] = el
              }}
              type="button"
              onClick={() => open(i)}
              data-cursor={i === current ? 'open' : undefined}
              aria-label={`${c.e.title}: ${c.shot.label}`}
              className="absolute left-0 top-0 block aspect-[4/3] w-[56vw] overflow-hidden bg-navy outline-offset-8 will-change-transform sm:w-[40vw] lg:w-[clamp(280px,25vw,400px)]"
              style={{ visibility: 'hidden', opacity: 0 }}
            >
              <img src={c.shot.src} alt={c.shot.caption} loading={i < 5 || i > n - 4 ? 'eager' : 'lazy'} decoding="async" draggable={false} className="h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
      </div>

      {/* Left column: facts, counter (desktop) */}
      <div className={`micro absolute bottom-5 left-[68px] z-10 hidden w-[calc(var(--rail)-40px)] transition-opacity duration-1000 lg:block ${show}`}>
        <dl key={e.id} className="blur-in grid grid-cols-[72px_1fr] gap-x-3 gap-y-1.5">
          {e.role && (
            <>
              <dt className="text-snow/45">{t.work.role}</dt>
              <dd className="text-snow">{e.role}</dd>
            </>
          )}
          {e.year && (
            <>
              <dt className="text-snow/45">{t.work.year}</dt>
              <dd className="text-snow">{e.year}</dd>
            </>
          )}
          {e.stack && (
            <>
              <dt className="text-snow/45">{t.work.stack}</dt>
              <dd className="text-snow">{e.stack}</dd>
            </>
          )}
          {e.status && (
            <>
              <dt className="text-snow/45">{t.work.status}</dt>
              <dd className="flex items-center gap-1.5 text-snow">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                {e.status}
              </dd>
            </>
          )}
        </dl>
        <p className="mt-[18vh] text-snow/45">{t.work.selected}</p>
        <div className="flex items-end">
          <p key={current} className="blur-in -ml-[0.06em] text-[clamp(120px,12.5vw,180px)] font-normal leading-[0.8] tracking-[-0.04em] tabular-nums">
            {pad(current + 1)}
          </p>
          <p className="mb-2 ml-2 text-snow/45">/{pad(n)}</p>
        </div>
        <p className="mt-6 text-snow/45">{t.scroll}</p>
      </div>

      {/* Right column: the list (desktop) */}
      <div className={`absolute inset-y-0 right-10 hidden w-[clamp(240px,20vw,300px)] [mask-image:linear-gradient(transparent_4%,black_30%,black_70%,transparent_96%)] transition-opacity duration-1000 lg:block ${show}`}>
        <ol className="absolute inset-x-0 top-1/2 transition-transform duration-[900ms] ease-[var(--ease-cine)]" style={{ transform: `translateY(calc(-${card.ei} * 150px - 75px))` }}>
          {entries.map((en, i) => {
            const on = i === card.ei
            return (
              <li key={en.id} className="h-[150px]">
                <button
                  type="button"
                  onMouseEnter={() => sfx('tick')}
                  onClick={() => (on ? openCase(en.id) : goTo(firstCardOf[i]))}
                  className={`flex h-full w-full flex-col items-center justify-center text-center transition-[opacity,filter] duration-700 ${on ? 'opacity-100' : 'opacity-20 blur-[2px] hover:opacity-60 hover:blur-0'}`}
                  aria-current={on ? 'true' : undefined}
                >
                  <span className="micro text-snow/50">{en.kind}</span>
                  <span className="serif-caps mt-1.5 text-[22px] leading-none">{en.title}</span>
                  <span className="my-2.5 h-px w-3 bg-snow/50" aria-hidden="true" />
                  <span className="micro line-clamp-3 max-w-[240px] text-snow/70">{en.blurb}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {/* Colours of the current screen (desktop: right edge, phone: under the text) */}
      <div className={`absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-1.5 transition-opacity duration-1000 lg:flex ${show}`} aria-hidden="true">
        {palette.map((c, i) => (
          <span key={i} className="block h-3.5 w-3.5 rounded-full border border-white/15 transition-colors duration-700" style={{ background: c }} />
        ))}
      </div>

      {/* Bottom right (desktop) */}
      <div className={`micro absolute bottom-5 right-5 hidden items-center gap-5 transition-opacity duration-1000 lg:flex ${show}`}>
        <span key={current} className="blur-in max-w-[340px] truncate text-snow/45">
          <span className="text-snow">{card.shot.label}</span>
          {card.shot.meta ? ` · ${card.shot.meta}` : ''}
        </span>
        {e.url && (
          <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-snow hover:text-accent">
            {t.work.visit} <ArrowUpRight size={11} />
          </a>
        )}
        <button type="button" onClick={() => navigate({ page: 'playground' })} className="flex items-center gap-1.5 text-snow hover:text-accent">
          ’{String(new Date().getFullYear()).slice(2)} {t.nav.playground} <span aria-hidden="true">▶</span>
        </button>
      </div>

      {/* Phone and tablet */}
      <div className={`pointer-events-none absolute inset-x-0 top-[68px] flex items-end justify-center gap-1 transition-opacity duration-1000 lg:hidden ${show}`}>
        <p key={current} className="blur-in text-[clamp(72px,24vw,120px)] font-normal leading-[0.8] tracking-[-0.05em] tabular-nums">
          {pad(current + 1)}
        </p>
        <p className="micro mb-1 text-snow/45">/{pad(n)}</p>
      </div>
      <div className={`absolute inset-x-0 bottom-0 px-5 pb-6 text-center transition-opacity duration-1000 lg:hidden ${show}`}>
        <div key={e.id} className="blur-in">
          <p className="micro text-snow/50">{e.kind}</p>
          <button type="button" onClick={() => openCase(e.id)} className="serif-caps mt-1.5 text-[clamp(30px,9vw,48px)] leading-none">
            {e.title}
          </button>
          <p className="micro mx-auto mt-3 line-clamp-3 max-w-[300px] text-snow/65">{e.blurb}</p>
        </div>
        <p key={current} className="blur-in micro mx-auto mt-3 max-w-[320px] truncate text-snow/40">
          {card.shot.label}
        </p>
        <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
          {palette.map((c, i) => (
            <span key={i} className="block h-3 w-3 rounded-full border border-white/15 transition-colors duration-700" style={{ background: c }} />
          ))}
        </div>
      </div>
    </section>
  )
}

/** Three main colours of an image, read from a tiny copy of it. */
const paletteCache = new Map<string, string[]>()
const FALLBACK = ['#1d1d1d', '#3a3a3a', '#ff4d2e']
function usePalette(src: string) {
  const [colors, setColors] = useState(() => paletteCache.get(src) ?? FALLBACK)
  useEffect(() => {
    const hit = paletteCache.get(src)
    if (hit) return setColors(hit)
    let live = true
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      try {
        const c = document.createElement('canvas')
        c.width = c.height = 32
        const ctx = c.getContext('2d', { willReadFrequently: true })
        if (!ctx) return
        ctx.drawImage(img, 0, 0, 32, 32)
        const data = ctx.getImageData(0, 0, 32, 32).data
        const buckets = new Map<string, { n: number; r: number; g: number; b: number }>()
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const key = `${r >> 5}-${g >> 5}-${b >> 5}`
          const bk = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
          bk.n++
          bk.r += r
          bk.g += g
          bk.b += b
          buckets.set(key, bk)
        }
        const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).map((bk) => [bk.r / bk.n, bk.g / bk.n, bk.b / bk.n])
        const picked: number[][] = []
        for (const c of sorted) {
          if (picked.every((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > 60)) picked.push(c)
          if (picked.length === 3) break
        }
        while (picked.length < 3) picked.push([40, 40, 40])
        const out = picked.map(([r, g, b]) => `rgb(${r | 0} ${g | 0} ${b | 0})`)
        paletteCache.set(src, out)
        if (live) setColors(out)
      } catch {
        /* keep the fallback colours */
      }
    }
    img.src = src
    return () => {
      live = false
    }
  }, [src])
  return colors
}
