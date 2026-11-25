import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'
import { useEntries } from '../data/entries'
import { getLenis } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { navigate } from '../lib/router'
import { sfx } from '../lib/sound'

/** Scroll distance per screen, as a share of the viewport height. */
const STEP = 0.5

/**
 * Selected work: a pinned stage. Screens float along a curved, slightly twisted ribbon through the centre.
 * Left: facts of the current entry and a big counter. Right: the list of entries. Under the screen: what it shows.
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
  const firstCardOf = useMemo(() => entries.map((e) => cards.findIndex((c) => c.e.id === e.id)), [entries, cards])

  const section = useRef<HTMLElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const [current, setCurrent] = useState(0)
  const card = cards[Math.min(current, cards.length - 1)]
  const e = card.e

  // Ribbon animation: read scroll, ease toward it, place every screen on a twisted drum
  useEffect(() => {
    const sec = section.current
    if (!sec) return
    const reduced = prefersReducedMotion()
    const n = cards.length
    let pos = 0
    let raf = 0
    let last = -1
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const r = sec.getBoundingClientRect()
      const span = r.height - innerHeight
      const target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * (n - 1) : 0
      pos += (target - pos) * (reduced ? 1 : 0.1)
      if (Math.abs(target - pos) < 0.0005) pos = target
      if (r.bottom < -50 || r.top > innerHeight + 50) return

      const first = items.current[0]
      const h = first?.offsetHeight ?? 240
      const R = h * 1.55
      const step = (h * 1.2) / R
      const wide = innerWidth >= 1024
      items.current.forEach((el, i) => {
        if (!el || i >= n) return
        const d = i - pos
        const a = d * step
        if (Math.abs(a) > 1.7) {
          el.style.visibility = 'hidden'
          return
        }
        el.style.visibility = 'visible'
        const y = R * Math.sin(a)
        const z = R * (Math.cos(a) - 1)
        // a gentle zig-zag and twist so the stack feels like loose prints, not a list
        const sway = Math.sin(i * 1.7) * (wide ? 70 : 18) * Math.min(1, Math.abs(d) + 0.15)
        const twist = Math.sin(i * 1.3) * 10 * Math.min(1, Math.abs(d))
        el.style.transform = `translate3d(calc(-50% + ${sway.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${(-a).toFixed(4)}rad) rotateY(${twist.toFixed(2)}deg) rotateZ(${(Math.sin(i * 2.1) * 2.2 * Math.min(1, Math.abs(d))).toFixed(2)}deg)`
        el.style.opacity = String(Math.max(0, Math.min(1, 1.85 - Math.abs(a))))
        el.style.zIndex = String(100 - Math.round(Math.abs(d) * 4))
        const shade = el.lastElementChild as HTMLElement | null
        if (shade) shade.style.opacity = String(Math.min(0.85, Math.abs(a) * 0.6))
        el.tabIndex = Math.abs(d) < 0.5 ? 0 : -1
      })
      const idx = Math.round(pos)
      if (idx !== last) {
        if (last !== -1) sfx('tick')
        last = idx
        setCurrent(idx)
      }
    }
    loop()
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
      }, 220)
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

  const show = ready ? 'opacity-100' : 'opacity-0'
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <section ref={section} aria-label={t.work.selected} className="relative" style={{ height: `calc(100svh + ${(cards.length - 1) * STEP * 100}svh)` }}>
      <h1 className="sr-only">
        {site.name}: {site.role}
      </h1>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Ribbon */}
        <div className="absolute inset-x-0 top-[8%] bottom-[40%] [perspective:1300px] lg:inset-y-0 lg:left-[var(--rail)] lg:right-[clamp(300px,28vw,420px)]">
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
                className="absolute left-0 top-0 block aspect-[16/10] w-[72vw] overflow-hidden bg-navy outline-offset-8 [backface-visibility:hidden] will-change-transform sm:w-[54vw] lg:w-[clamp(300px,25vw,440px)]"
                style={{ visibility: i < 4 ? 'visible' : 'hidden' }}
              >
                <img src={c.shot.src} alt={c.shot.caption} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" draggable={false} className="h-full w-full object-cover object-top" />
                <span className="pointer-events-none absolute inset-0 bg-void" style={{ opacity: 0 }} />
              </button>
            ))}
          </div>
          {/* What this screen shows (desktop) */}
          <div key={current} className="fade-up micro pointer-events-none absolute inset-x-0 bottom-[7%] mx-auto hidden max-w-[440px] text-center lg:block">
            <p className="text-snow">
              <span className="font-mono text-[10px] text-accent">{pad(card.si + 1)}</span> {card.shot.label}
              {card.shot.meta && <span className="text-snow/45"> · {card.shot.meta}</span>}
            </p>
            <p className="mt-1 text-snow/50">{card.shot.caption}</p>
          </div>
        </div>

        {/* Left column: tagline, facts and counter (desktop) */}
        <div className={`micro absolute bottom-16 left-[68px] hidden w-[calc(var(--rail)-48px)] transition-opacity duration-700 lg:block ${show}`}>
          <p className="mb-10 max-w-[230px] text-snow/60">{t.tagline}</p>
          <dl key={e.id} className="fade-up grid grid-cols-[84px_1fr] gap-x-3 gap-y-2.5">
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
            {e.status && (
              <>
                <dt className="text-snow/45">{t.work.status}</dt>
                <dd className="flex items-center gap-1.5 text-snow">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  {e.status}
                </dd>
              </>
            )}
            {e.stack && (
              <>
                <dt className="text-snow/45">{t.work.stack}</dt>
                <dd className="text-snow">{e.stack}</dd>
              </>
            )}
          </dl>
          <div className="mt-12 flex items-end gap-3">
            <div>
              <p className="text-snow/45">{t.work.selected}</p>
              <p key={e.id} className="digit-in mt-1 text-[clamp(110px,10vw,170px)] font-light leading-[0.78] tracking-[-0.06em] tabular-nums">
                {pad(card.ei + 1)}
              </p>
            </div>
            <p className="pb-2 text-[12px] text-snow/45">/{pad(entries.length)}</p>
          </div>
          <p className="mt-4 text-snow/30">{t.work.hint}</p>
        </div>

        {/* Right column: the list (desktop) */}
        <div className={`absolute inset-y-0 right-0 hidden w-[clamp(300px,28vw,420px)] [mask-image:linear-gradient(transparent_6%,black_24%,black_76%,transparent_94%)] transition-opacity duration-700 lg:block ${show}`}>
          <ol className="absolute inset-x-6 top-1/2 transition-transform duration-[900ms] ease-[var(--ease-cine)]" style={{ transform: `translateY(calc(-${card.ei} * 190px - 95px))` }}>
            {entries.map((en, i) => {
              const on = i === card.ei
              return (
                <li key={en.id} className="h-[190px]">
                  <button
                    type="button"
                    onMouseEnter={() => sfx('tick')}
                    onClick={() => (on ? openCase(en.id) : goTo(firstCardOf[i]))}
                    className={`flex h-full w-full flex-col items-center justify-center text-center transition-[opacity,filter] duration-700 ${on ? 'opacity-100' : 'opacity-25 blur-[1.5px] hover:opacity-60 hover:blur-0'}`}
                    aria-current={on ? 'true' : undefined}
                  >
                    <span className="micro text-snow/50">{en.kind}</span>
                    <span className="serif-caps mt-2 text-[clamp(26px,2.2vw,36px)]">{en.title}</span>
                    <span className="my-3 h-px w-6 bg-snow/30" aria-hidden="true" />
                    <span className="micro max-w-[270px] text-snow/70">{en.blurb}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col gap-1.5" aria-hidden="true">
            {cards.map((c, i) => (
              <span key={c.shot.src + i} className={`block h-px transition-all duration-500 ${i === current ? 'w-4 bg-snow' : c.ei === card.ei ? 'w-2 bg-snow/50' : 'w-2 bg-snow/15'}`} />
            ))}
          </div>
        </div>

        {/* Actions (desktop) */}
        <div className={`micro absolute bottom-5 right-5 hidden items-center gap-5 transition-opacity duration-700 lg:flex ${show}`}>
          <button type="button" onClick={() => openCase(e.id)} className="text-snow underline underline-offset-4 hover:text-accent">
            {t.work.view}
          </button>
          {e.url && (
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-snow px-3.5 py-1.5 text-void hover:bg-accent">
              {t.work.visit} <ArrowUpRight size={12} />
            </a>
          )}
        </div>

        {/* Mobile / tablet panel */}
        <div className={`absolute inset-x-0 bottom-0 px-5 pb-6 transition-opacity duration-700 lg:hidden ${show}`}>
          <p key={current} className="fade-up micro mb-3 line-clamp-2 text-snow/50">
            <span className="text-snow">{card.shot.label}</span> · {card.shot.caption}
          </p>
          <div className="flex items-end justify-between border-t border-line pt-4">
            <div key={e.id} className="fade-up min-w-0">
              <p className="micro text-snow/50">{e.kind}</p>
              <p className="serif-caps mt-1.5 text-[clamp(36px,10vw,56px)]">{e.title}</p>
            </div>
            <p className="text-[12px] text-snow/50">
              <span className="text-snow">{pad(card.ei + 1)}</span>/{pad(entries.length)}
            </p>
          </div>
          <p key={`${e.id}-b`} className="fade-up micro mt-2 max-w-md text-snow/65">
            {e.blurb}
          </p>
          <div className="micro mt-4 flex items-center gap-3">
            <button type="button" onClick={() => openCase(e.id)} className="rounded-full border border-line px-4 py-2 text-snow">
              {t.work.view}
            </button>
            {e.url && (
              <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-snow px-4 py-2 text-void">
                {t.work.visit} <ArrowUpRight size={12} />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
