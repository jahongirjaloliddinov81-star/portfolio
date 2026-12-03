import { useEffect, useMemo, useRef, useState } from 'react'
import { site } from '../data/site'
import { useEntries } from '../data/entries'
import { getLenis } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { navigate } from '../lib/router'
import { sfx } from '../lib/sound'

/** The projects on the first page, one homepage picture each. Everything else lives on the case pages. */
const WORK_IDS = ['soliha-cooking', 'spetion-school', 'medora-ai', 'atmosphere']

/** Scroll distance per screen, as a share of the viewport height. */
const STEP = 0.9

/**
 * Where a screen sits on the ribbon, by its distance from the current one (d).
 * Earlier screens (d < 0) climb away to the top right, tilting back; later ones (d > 0)
 * come toward you at the bottom left, almost edge-on. Values in card widths and degrees.
 */
interface Pose {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
  s: number
}
const KEYS: [number, Pose][] = [
  [-4, { x: 1.5, y: -1.62, z: -520, rx: 52, ry: -58, rz: -9, s: 0.6 }],
  [-3, { x: 1.28, y: -1.45, z: -400, rx: 48, ry: -50, rz: -8, s: 0.7 }],
  [-2, { x: 0.98, y: -1.22, z: -240, rx: 40, ry: -34, rz: -7, s: 0.84 }],
  [-1, { x: 0.43, y: -0.93, z: -70, rx: 29, ry: -9, rz: -4, s: 0.96 }],
  [0, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }],
  [1, { x: -0.7, y: 0.98, z: 70, rx: -62, ry: 7, rz: 7, s: 1.14 }],
  [2, { x: -1.1, y: 1.55, z: 120, rx: -74, ry: 10, rz: 9, s: 1.2 }],
  [3, { x: -1.4, y: 2.1, z: 160, rx: -84, ry: 12, rz: 10, s: 1.25 }],
]
/**
 * With only a couple of screens the ribbon does not loop: the one you are on lies flat and whole in the
 * middle, the other leans back behind it (up and right once seen, down and left still to come), still readable.
 */
const KEYS_FEW: [number, Pose][] = [
  [-3, { x: 1.36, y: -1.5, z: -860, rx: 42, ry: -46, rz: -8, s: 0.4 }],
  [-2, { x: 1.05, y: -1.1, z: -620, rx: 34, ry: -40, rz: -6, s: 0.5 }],
  [-1, { x: 0.66, y: -0.66, z: -340, rx: 22, ry: -30, rz: -4, s: 0.66 }],
  [0, { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }],
  [1, { x: -0.72, y: 0.34, z: -340, rx: -18, ry: 28, rz: 4, s: 0.62 }],
  [2, { x: -1.1, y: 0.7, z: -620, rx: -28, ry: 38, rz: 6, s: 0.48 }],
  [3, { x: -1.4, y: 1.02, z: -860, rx: -36, ry: 46, rz: 8, s: 0.36 }],
]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function poseAt(d: number, keys = KEYS): Pose {
  const c = Math.max(keys[0][0], Math.min(keys[keys.length - 1][0], d))
  let i = 0
  while (i < keys.length - 2 && keys[i + 1][0] < c) i++
  const [d0, p0] = keys[i]
  const [d1, p1] = keys[i + 1]
  const t = (c - d0) / (d1 - d0)
  const e = t * t * (3 - 2 * t) * 0.35 + t * 0.65
  return {
    x: lerp(p0.x, p1.x, e),
    y: lerp(p0.y, p1.y, e),
    z: lerp(p0.z, p1.z, e),
    rx: lerp(p0.rx, p1.rx, e),
    ry: lerp(p0.ry, p1.ry, e),
    rz: lerp(p0.rz, p1.rz, e),
    s: lerp(p0.s, p1.s, e),
  }
}

/**
 * Selected work: a pinned stage. Scrolling moves the screens along a twisted 3D ribbon through the centre.
 * Left: facts of the current entry and a big counter. Right: the list of entries and the colours of the screen.
 */
export function Work({ ready }: { ready: boolean }) {
  const { t } = useI18n()
  const all = useEntries()
  const entries = useMemo(() => WORK_IDS.map((id) => all.find((e) => e.id === id)).filter((e): e is NonNullable<typeof e> => !!e), [all])
  // one screen per project: its homepage, whole
  const cards = useMemo(() => entries.map((e, ei) => ({ e, ei, shot: e.project?.preview ? { ...e.shots[0], src: e.project.preview.src, caption: e.project.preview.alt } : e.shots[0], si: 0 })), [entries])
  const firstCardOf = useMemo(() => entries.map((e) => cards.findIndex((c) => c.e.id === e.id)), [entries, cards])

  const section = useRef<HTMLElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const [current, setCurrent] = useState(0)
  const card = cards[Math.min(current, cards.length - 1)]
  const e = card.e

  // the moment the site was uncovered: the ribbon starts as a tight stack and opens up
  const born = useRef(0)
  useEffect(() => {
    if (ready && !born.current) born.current = performance.now()
  }, [ready])

  // Ribbon animation: read scroll, ease toward it, place every screen on the ribbon
  useEffect(() => {
    const sec = section.current
    if (!sec) return
    const reduced = prefersReducedMotion()
    const n = cards.length
    const few = n <= 4
    let pos = 0
    let raf = 0
    let last = -1
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const r = sec.getBoundingClientRect()
      const span = r.height - innerHeight
      const target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * (n - 1) : 0
      pos += (target - pos) * (reduced ? 1 : 0.09)
      if (Math.abs(target - pos) < 0.0005) pos = target
      if (r.bottom < -50 || r.top > innerHeight + 50) return

      // entrance: while the curtain comes down the screens are a tight leaning stack, then they open out
      const age = reduced ? 1 : born.current ? Math.min(1, (now - born.current - 520) / 1000) : 0
      const open = age <= 0 ? 0 : 1 - (1 - age) ** 3

      const w = items.current[0]?.offsetWidth ?? 340
      items.current.forEach((el, i) => {
        if (!el || i >= n) return
        // the ribbon is a loop: the last screens wait above the first one
        let d = few ? i - pos : (((i - pos) % n) + n) % n
        if (!few && d > n / 2) d -= n
        const visible = open < 1 ? Math.abs(d) <= 6.5 : few || (d >= -4.2 && d <= 3)
        if (!visible) {
          el.style.visibility = 'hidden'
          return
        }
        el.style.visibility = 'visible'
        const p = poseAt(d, few ? KEYS_FEW : KEYS)
        const k = 1 - open
        const x = lerp(p.x, -d * 0.11, k)
        const y = lerp(p.y, d * 0.26 - 0.35, k)
        const z = lerp(p.z, -Math.abs(d) * 18, k)
        const rx = lerp(p.rx, 16, k)
        const ry = lerp(p.ry, -22, k)
        const rz = lerp(p.rz, -7, k)
        const sc = lerp(p.s, 1.02, k)
        el.style.transform =
          `translate3d(calc(-50% + ${(x * w).toFixed(1)}px), calc(-50% + ${(y * w).toFixed(1)}px), ${z.toFixed(1)}px) ` +
          `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`
        const dPos = d
        const fade = open < 1 ? 1 : dPos < -3.2 ? Math.max(0, (dPos + 4.2) / 1) : dPos > 2 ? Math.max(0, 3 - dPos) : 1
        el.style.opacity = String(born.current || reduced ? fade : 0)
        el.style.zIndex = String(open < 1 ? 300 + Math.round(d * 10) : dPos > 0 ? 200 + Math.round(dPos * 10) : 100 - Math.round(-dPos * 10))
        // light falls from the front: screens turned away from you get darker
        const shade = el.lastElementChild as HTMLElement | null
        if (shade) shade.style.opacity = String(Math.min(0.6, Math.abs(rx) / 170 + Math.abs(ry) / 200))
        el.tabIndex = Math.abs(d) < 0.5 ? 0 : -1
      })
      const idx = Math.round(pos)
      if (idx !== last) {
        if (last !== -1) sfx('tick')
        last = idx
        setCurrent(idx)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [cards])

  // Settle on the nearest screen when scrolling stops (smooth scroll only)
  useEffect(() => {
    let timer = 0
    const onScroll = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const lenis = getLenis()
        const sec = section.current
        if (!lenis || !sec) return
        const r = sec.getBoundingClientRect()
        const span = r.height - innerHeight
        if (r.top > 0 || r.bottom < innerHeight) return
        const raw = (-r.top / span) * (cards.length - 1)
        const near = Math.round(raw)
        if (Math.abs(raw - near) < 0.02) return
        lenis.scrollTo(scrollY + ((near - raw) / (cards.length - 1)) * span, { duration: 0.7 })
      }, 200)
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      clearTimeout(timer)
    }
  }, [cards.length])

  const goTo = (i: number) => {
    const sec = section.current
    if (!sec) return
    const span = sec.offsetHeight - innerHeight
    const y = sec.offsetTop + (i / Math.max(1, cards.length - 1)) * span
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const openCase = (id: string) => {
    sfx('click')
    navigate({ page: 'case', id })
  }
  const open = (i: number) => (i !== current ? goTo(i) : openCase(cards[i].e.id))
  const palette = usePalette(card.shot.src)

  const show = ready ? 'opacity-100' : 'opacity-0'
  // the side panels wait for the ribbon to open, then sharpen into place
  const after = `after-ribbon ${ready ? '' : 'is-hidden'}`
  const pad = (n: number) => String(n).padStart(2, '0')
  const facts = [
    [t.work.role, e.role],
    [t.work.year, e.year],
    [t.work.stack, e.stack],
    [t.work.status, e.status],
  ].filter(([, v]) => v)

  return (
    <section ref={section} aria-label={t.work.selected} className="relative" style={{ height: `calc(100svh + ${(cards.length - 1) * STEP * 100}svh)` }}>
      <h1 className="sr-only">
        {site.name}: {site.role}
      </h1>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Ribbon: centred on the screen */}
        <div className="absolute inset-x-0 top-[16%] bottom-[28%] [perspective:1100px] [perspective-origin:50%_45%] lg:inset-0">
          <div className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d] lg:top-[50.5%]">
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
                className="absolute left-0 top-0 block aspect-[16/10] w-[86vw] overflow-hidden border border-white/10 bg-navy outline-offset-8 will-change-transform sm:w-[64vw] lg:w-[clamp(340px,36vw,720px)]"
                style={{ visibility: 'hidden', opacity: 0 }}
              >
                <img src={c.shot.src} alt={c.shot.caption} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" draggable={false} className="h-full w-full object-contain" />
                <span className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: 0 }} />
              </button>
            ))}
          </div>
        </div>

        {/* Facts of the current entry, at mid height (desktop) */}
        <div className={`micro absolute left-5 top-[43.5%] hidden w-[min(28vw,420px)] lg:block ${after}`}>
          <dl key={e.id} className="blur-in grid grid-cols-1 gap-y-[34px]">
            {facts.map(([k, v], i) => (
              <div key={k} className={`grid grid-cols-[clamp(50px,4.6vw,66px)_1fr] ${i % 2 ? '' : ''}`}>
                <dt className="text-snow/55">{k}</dt>
                <dd className="text-snow">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Counter, bottom left (desktop) */}
        <div className={`pointer-events-none absolute bottom-0 left-[clamp(170px,13.4vw,200px)] z-[150] hidden lg:block ${after}`}>
          <div className="relative">
            <p className="micro absolute -left-[0px] top-[2px] -translate-x-full pr-4 text-snow/55">{t.work.selected}</p>
            <p key={current} className="blur-in text-[clamp(130px,12.5vw,190px)] font-normal leading-[0.74] tracking-[-0.06em] text-snow tabular-nums [margin-bottom:-0.06em]">
              {pad(current + 1)}
            </p>
            <p className="micro absolute -right-10 top-[2px] text-snow">/{pad(cards.length)}</p>
          </div>
        </div>
        <p className={`micro absolute bottom-5 left-5 hidden text-snow/60 lg:block ${after}`}>{t.scroll}</p>

        {/* Right column: the list (desktop) */}
        <div className={`absolute inset-y-0 right-[calc(10.5vw-20px)] hidden w-[clamp(220px,17vw,260px)] lg:block ${after}`}>
          <ol className="absolute inset-x-0 top-1/2 transition-transform duration-[900ms] ease-[var(--ease-cine)]" style={{ transform: `translateY(calc(-${card.ei} * 147px - 73px))` }}>
            {entries.map((en, i) => {
              const on = i === card.ei
              const far = Math.abs(i - card.ei)
              return (
                <li key={en.id} className="h-[147px]">
                  <button
                    type="button"
                    onMouseEnter={() => sfx('tick')}
                    onClick={() => (on ? openCase(en.id) : goTo(firstCardOf[i]))}
                    className="flex h-full w-full flex-col items-center justify-center text-center transition-[opacity,filter] duration-700 hover:!opacity-80 hover:![filter:none]"
                    style={{ opacity: on ? 1 : Math.max(0.08, 0.32 - far * 0.08), filter: on ? 'none' : `blur(${Math.min(3, far * 1.2)}px)` }}
                    aria-current={on ? 'true' : undefined}
                  >
                    <span className="micro text-snow/55">{en.kind}</span>
                    <span className="serif-caps mt-1.5 text-[24px] leading-none text-snow">{en.title}</span>
                    <span className="my-2 h-px w-2.5 bg-snow" aria-hidden="true" />
                    <span className="micro line-clamp-3 text-snow/85">{en.blurb}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Colours of the current screen */}
        <div className={`absolute right-4 top-1/2 hidden -translate-y-1/2 gap-[3px] lg:flex ${after}`} aria-hidden="true">
          {palette.map((c, i) => (
            <span key={i} className="block h-[11px] w-[11px] transition-colors duration-700" style={{ background: c }} />
          ))}
        </div>

        {/* Bottom right (desktop) */}
        <button
          type="button"
          onClick={() => navigate({ page: 'playground' })}
          className={`micro absolute bottom-5 right-5 hidden items-center gap-1.5 text-snow underline underline-offset-2 transition-opacity duration-700 hover:text-accent lg:flex ${show}`}
        >
          ’{String(new Date().getFullYear()).slice(2)} {t.nav.playground.toLowerCase()} <span aria-hidden="true" className="no-underline">▶</span>
        </button>

        {/* Phone and tablet */}
        <div className={`pointer-events-none absolute inset-x-0 top-[64px] z-[300] flex items-start justify-center gap-1 transition-opacity duration-700 lg:hidden ${show}`}>
          <p key={current} className="blur-in text-[clamp(64px,22vw,110px)] font-normal leading-[0.8] tracking-[-0.06em] tabular-nums">
            {pad(current + 1)}
          </p>
          <p className="micro mt-1 text-snow/60">/{pad(cards.length)}</p>
        </div>
        <div className={`absolute inset-x-0 bottom-0 z-[300] px-5 pb-6 text-center transition-opacity duration-700 lg:hidden ${show}`}>
          <div key={e.id} className="blur-in">
            <p className="micro text-snow/55">{e.kind}</p>
            <button type="button" onClick={() => openCase(e.id)} className="serif-caps mt-1.5 text-[clamp(30px,9vw,46px)] leading-none">
              {e.title}
            </button>
            <p className="micro mx-auto mt-3 line-clamp-3 max-w-[300px] text-snow/70">{e.blurb}</p>
          </div>
          <div className="mt-4 flex justify-center gap-[3px]" aria-hidden="true">
            {palette.map((c, i) => (
              <span key={i} className="block h-[11px] w-[11px] transition-colors duration-700" style={{ background: c }} />
            ))}
          </div>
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
    if (hit) {
      setColors(hit)
      return
    }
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
          const key = `${data[i] >> 5}-${data[i + 1] >> 5}-${data[i + 2] >> 5}`
          const bk = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
          bk.n++
          bk.r += data[i]
          bk.g += data[i + 1]
          bk.b += data[i + 2]
          buckets.set(key, bk)
        }
        const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).map((bk) => [bk.r / bk.n, bk.g / bk.n, bk.b / bk.n])
        const picked: number[][] = []
        for (const col of sorted) {
          if (picked.every((p) => Math.hypot(p[0] - col[0], p[1] - col[1], p[2] - col[2]) > 60)) picked.push(col)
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
