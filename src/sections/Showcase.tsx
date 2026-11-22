import { useEffect, useRef } from 'react'
import { projects } from '../data/projects'
import { gsap } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { ScriptTitle } from '../components/ui'
import { ui } from '../lib/store'

const totalFeatures = projects.reduce((n, p) => n + p.featureGroups.reduce((m, g) => m + g.items.length, 0), 0)
const totalScreens = projects.reduce((n, p) => n + p.gallery.length, 0)

/** Real numbers only: every value is computed from the project data or the projects' own docs. */
const stats = [
  { value: String(projects.length), label: 'Live products', note: 'A shop, a school platform and a Telegram bot' },
  { value: `${totalFeatures}`, label: 'Features shipped', note: 'Counted from every project, area by area' },
  { value: '137', label: 'Permission tests', note: 'Database security tests in Spetion alone' },
  { value: '3', label: 'Languages', note: 'Uzbek, Russian and English' },
]

export function Stats() {
  return (
    <div className="mx-auto grid max-w-[1440px] gap-3 px-5 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className="group relative overflow-hidden rounded-2xl border border-ice/15 bg-[linear-gradient(150deg,rgb(37_99_255/0.35),rgb(11_18_36/0.9)_55%,rgb(3_4_7/1))] p-7"
        >
          <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-neon/20 blur-3xl transition-transform duration-700 group-hover:scale-150" />
          <p className="section-index">{String(i + 1).padStart(2, '0')}</p>
          <p className="mt-6 font-display font-medium tracking-[-0.04em] text-[clamp(64px,7vw,104px)] leading-none text-snow">{s.value}</p>
          <p className="mt-4 font-mono text-[11px] tracking-[0.2em] text-ice uppercase">{s.label}</p>
          <p className="mt-2 text-[13px] text-mute">{s.note}</p>
        </div>
      ))}
    </div>
  )
}

/** Scattered real screens floating at different speeds while you scroll. */
const placements = [
  { x: 4, y: 6, w: 26, speed: -140 },
  { x: 62, y: 2, w: 30, speed: -60 },
  { x: 34, y: 22, w: 24, speed: -220 },
  { x: 76, y: 34, w: 20, speed: -120 },
  { x: 8, y: 46, w: 22, speed: -40 },
  { x: 44, y: 56, w: 28, speed: -170 },
  { x: 80, y: 64, w: 18, speed: -260 },
  { x: 18, y: 76, w: 20, speed: -100 },
]

export function FloatingGallery() {
  const root = useRef<HTMLDivElement>(null)
  const shots = projects.flatMap((p) => p.gallery.map((g, i) => ({ p, g, i }))).filter((_, k) => k % 3 === 0).slice(0, placements.length)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-speed]').forEach((card) => {
        gsap.fromTo(card, { y: 0 }, { y: Number(card.dataset.speed), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="showcase" className="relative overflow-hidden bg-void py-28 sm:py-40" aria-label="Screens in motion">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <ScriptTitle className="text-[clamp(52px,8vw,128px)] text-snow">
            Screens in <em>motion</em>
          </ScriptTitle>
          <p className="max-w-sm text-[15px] leading-relaxed text-mute lg:pb-6">
            {totalScreens} real screens from live products, not mockups. Click any of them to open it.
          </p>
        </div>
      </div>
      <div ref={root} className="relative mx-auto mt-16 h-[120vh] max-w-[1600px] sm:h-[150vh]">
        {shots.map(({ p, g, i }, k) => {
          const pl = placements[k]
          return (
            <button
              key={g.src}
              type="button"
              data-speed={pl.speed}
              onClick={(e) => {
                const el = e.currentTarget
                ui.openWindow({ project: p, imageIndex: i, from: el.getBoundingClientRect(), getRect: () => el.getBoundingClientRect() })
              }}
              className="group absolute overflow-hidden rounded-xl border border-line bg-abyss shadow-[0_30px_80px_rgb(0_0_0/0.6)] transition-[border-color] hover:border-ice/50"
              style={{ left: `${pl.x}%`, top: `${pl.y}%`, width: `max(${pl.w}%, 150px)` }}
              aria-label={`Open ${p.title}: ${g.label}`}
              data-cursor="open"
            >
              <img src={g.src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-cine)] group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-void/90 to-transparent px-3 pb-2 pt-6 font-mono text-[9px] tracking-[0.16em] text-snow uppercase">
                <span>{p.title}</span>
                <span className="text-ice">{g.label}</span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
