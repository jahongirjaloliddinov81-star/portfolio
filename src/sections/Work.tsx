import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'
import { site } from '../data/site'
import { ui } from '../lib/store'
import { getLenis } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'

/** Screens on the ribbon: up to six desktop screenshots per project. */
const cards = projects.flatMap((project, pi) =>
  project.gallery
    .filter((g) => !g.src.includes('mobile'))
    .slice(0, 6)
    .map((image, ii) => ({ project, pi, image, ii })),
)
const firstCardOf = projects.map((p) => cards.findIndex((c) => c.project.id === p.id))

/** Scroll distance per screen, as a share of the viewport height. */
const STEP = 0.5

/**
 * Selected work: a pinned stage. Screens travel on a curved ribbon through the centre,
 * the left column shows the facts of the current project and the right column its place in the list.
 */
export function Work({ ready }: { ready: boolean }) {
  const { t } = useI18n()
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const [current, setCurrent] = useState(0)
  const card = cards[current]
  const p = card.project
  const pt = t.projects[p.id as keyof typeof t.projects]

  // Ribbon animation: read scroll, ease toward it, place every screen on a drum
  useEffect(() => {
    const sec = section.current
    const st = stage.current
    if (!sec || !st) return
    const reduced = prefersReducedMotion()
    let pos = 0
    let raf = 0
    let last = -1
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const r = sec.getBoundingClientRect()
      const span = r.height - innerHeight
      const target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * (cards.length - 1) : 0
      pos += (target - pos) * (reduced ? 1 : 0.11)
      if (Math.abs(target - pos) < 0.0005) pos = target
      // nothing to draw while the stage is off screen
      if (r.bottom < -50 || r.top > innerHeight + 50) return
      // fade the whole stage out as the next section arrives
      const exit = Math.min(1, Math.max(0, (r.bottom - innerHeight * 0.35) / (innerHeight * 0.65)))
      if (sticky.current) sticky.current.style.opacity = exit.toFixed(3)

      const h = items.current[0]?.offsetHeight ?? 260
      const R = h * 1.5
      const step = (h * 1.16) / R
      items.current.forEach((el, i) => {
        if (!el) return
        const d = i - pos
        const a = d * step
        if (Math.abs(a) > 1.75) {
          el.style.visibility = 'hidden'
          return
        }
        el.style.visibility = 'visible'
        const y = R * Math.sin(a)
        const z = R * (Math.cos(a) - 1)
        el.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${(-a).toFixed(4)}rad) rotateZ(${(d * -1.2).toFixed(2)}deg)`
        el.style.opacity = String(Math.max(0, Math.min(1, 1.9 - Math.abs(a))))
        el.style.zIndex = String(100 - Math.round(Math.abs(d) * 4))
        const shade = el.lastElementChild as HTMLElement | null
        if (shade) shade.style.opacity = String(Math.min(0.8, Math.abs(a) * 0.55))
        el.tabIndex = Math.abs(d) < 0.5 ? 0 : -1
      })
      const idx = Math.round(pos)
      if (idx !== last) {
        last = idx
        setCurrent(idx)
      }
    }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [])

  // Settle on the nearest screen when scrolling stops (desktop smooth scroll only)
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
  }, [])

  const goTo = (i: number) => {
    const sec = section.current
    if (!sec) return
    const span = sec.offsetHeight - innerHeight
    const y = sec.offsetTop + (i / (cards.length - 1)) * span
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const open = (i: number) => {
    if (i !== current) return goTo(i)
    ui.openDetail(cards[i].project)
  }

  const stack = useMemo(() => p.technologies.slice(0, 3).join(', '), [p])
  const show = ready ? 'opacity-100' : 'opacity-0'

  return (
    <section
      ref={section}
      id="work"
      aria-label={t.work.selected}
      className="relative"
      style={{ height: `calc(100svh + ${(cards.length - 1) * STEP * 100}svh)` }}
    >
      <h1 className="sr-only">
        {site.name}: {site.role}
      </h1>
      <div ref={sticky} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Ribbon */}
        <div
          ref={stage}
          className="absolute inset-x-0 top-[9%] bottom-[38%] [perspective:1400px] lg:inset-y-0 lg:left-[var(--rail)] lg:right-[clamp(300px,28vw,420px)]"
        >
          <div className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]">
            {cards.map((c, i) => (
              <button
                key={c.image.src}
                ref={(el) => {
                  items.current[i] = el
                }}
                type="button"
                onClick={() => open(i)}
                data-cursor={i === current ? 'view' : undefined}
                aria-label={`${c.project.title}: ${c.image.label}`}
                className="absolute left-0 top-0 block aspect-[16/10] w-[78vw] overflow-hidden bg-navy outline-offset-8 [backface-visibility:hidden] will-change-transform sm:w-[60vw] lg:w-[clamp(340px,30vw,520px)]"
                style={{ visibility: i < 4 ? 'visible' : 'hidden' }}
              >
                <img src={c.image.src} alt={c.image.alt} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" draggable={false} className="h-full w-full object-cover object-top" />
                <span className="pointer-events-none absolute inset-0 bg-void" style={{ opacity: 0 }} />
              </button>
            ))}
          </div>
        </div>

        {/* Left column: tagline, facts and counter (desktop) */}
        <div className={`micro absolute bottom-16 left-[68px] hidden w-[calc(var(--rail)-48px)] transition-opacity duration-700 lg:block ${show}`}>
          <p className="mb-10 max-w-[220px] text-snow/60">{t.tagline}</p>
          <dl key={p.id} className="fade-up grid grid-cols-[72px_1fr] gap-x-3 gap-y-2.5">
            <dt className="text-snow/45">{t.work.role}</dt>
            <dd className="text-snow">{pt.role}</dd>
            <dt className="text-snow/45">{t.work.year}</dt>
            <dd className="text-snow">{p.year}</dd>
            <dt className="text-snow/45">{t.work.status}</dt>
            <dd className="flex items-center gap-1.5 text-snow">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              {t.status[p.status]}
            </dd>
            <dt className="text-snow/45">{t.work.stack}</dt>
            <dd className="text-snow">{stack}</dd>
          </dl>
          <div className="mt-12 flex items-end gap-3">
            <div>
              <p className="text-snow/45">{t.work.selected}</p>
              <p key={p.id} className="digit-in serif-caps mt-1 text-[clamp(110px,10vw,170px)] leading-[0.78] tabular-nums">
                {String(card.pi + 1).padStart(2, '0')}
              </p>
            </div>
            <p className="pb-2 font-mono text-[11px] text-snow/45">/{String(projects.length).padStart(2, '0')}</p>
          </div>
          <p className="mt-4 font-mono text-[10px] text-snow/35">
            {t.work.screen} {String(card.ii + 1).padStart(2, '0')} · {card.image.label}
          </p>
          <p className="mt-1 text-snow/30">{t.work.hint}</p>
        </div>

        {/* Right column: the project list (desktop) */}
        <div className={`absolute inset-y-0 right-0 hidden w-[clamp(300px,28vw,420px)] [mask-image:linear-gradient(transparent_6%,black_24%,black_76%,transparent_94%)] transition-opacity duration-700 lg:block ${show}`}>
          <ol
            className="absolute inset-x-6 top-1/2 transition-transform duration-[900ms] ease-[var(--ease-cine)]"
            style={{ transform: `translateY(calc(-${card.pi} * 190px - 95px))` }}
          >
            {projects.map((proj, i) => {
              const tp = t.projects[proj.id as keyof typeof t.projects]
              const on = i === card.pi
              return (
                <li key={proj.id} className="h-[190px]">
                  <button
                    type="button"
                    onClick={() => (on ? ui.openDetail(proj) : goTo(firstCardOf[i]))}
                    className={`flex h-full w-full flex-col items-center justify-center text-center transition-[opacity,filter] duration-700 ${on ? 'opacity-100' : 'opacity-25 blur-[1.5px] hover:opacity-60 hover:blur-0'}`}
                    aria-current={on ? 'true' : undefined}
                  >
                    <span className="micro text-snow/50">{tp.kind}</span>
                    <span className="serif-caps mt-2 text-[clamp(24px,2vw,32px)]">{proj.title}</span>
                    <span className="my-3 h-px w-6 bg-snow/30" aria-hidden="true" />
                    <span className="micro max-w-[270px] text-snow/70">{tp.blurb}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          {/* screen ticks */}
          <div className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col gap-1.5" aria-hidden="true">
            {cards.map((c, i) => (
              <span key={c.image.src} className={`block h-px transition-all duration-500 ${i === current ? 'w-4 bg-snow' : c.pi === card.pi ? 'w-2 bg-snow/50' : 'w-2 bg-snow/15'}`} />
            ))}
          </div>
        </div>

        {/* Actions (desktop) */}
        <div className={`micro absolute bottom-5 right-5 hidden items-center gap-5 transition-opacity duration-700 lg:flex ${show}`}>
          <button type="button" onClick={() => ui.openDetail(p)} className="text-snow underline underline-offset-4 hover:text-accent">
            {t.work.view}
          </button>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-snow px-3.5 py-1.5 text-void hover:bg-accent">
            {t.work.visit} <ArrowUpRight size={12} />
          </a>
        </div>

        {/* Mobile / tablet panel */}
        <div className={`absolute inset-x-0 bottom-0 px-5 pb-6 transition-opacity duration-700 lg:hidden ${show}`}>
          <p className="micro mb-4 max-w-[300px] text-snow/50">{t.tagline}</p>
          <div className="flex items-end justify-between border-t border-line pt-4">
            <div key={p.id} className="fade-up min-w-0">
              <p className="micro text-snow/50">{pt.kind}</p>
              <p className="serif-caps mt-1.5 text-[clamp(34px,9vw,52px)]">{p.title}</p>
            </div>
            <p className="font-mono text-[11px] text-snow/50">
              <span className="text-snow">{String(card.pi + 1).padStart(2, '0')}</span>/{String(projects.length).padStart(2, '0')}
            </p>
          </div>
          <p key={`${p.id}-b`} className="fade-up micro mt-2 max-w-md text-snow/65">
            {pt.blurb}
          </p>
          <div className="micro mt-4 flex items-center gap-3">
            <button type="button" onClick={() => ui.openDetail(p)} className="rounded-full border border-line px-4 py-2 text-snow">
              {t.work.view}
            </button>
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-snow px-4 py-2 text-void">
              {t.work.visit} <ArrowUpRight size={12} />
            </a>
            <span className="ml-auto font-mono text-[10px] text-snow/35">{card.image.label}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
